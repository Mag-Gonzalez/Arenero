import http from 'node:http';
import { URL } from 'node:url';
import { renderDepartureEmail } from './template.mjs';
import { getJob, listJobs, upsertJob } from './store.mjs';
import { sendDepartureMail, isConfigured } from './mailer.mjs';

try { process.loadEnvFile(); } catch { /* .env optional */ }

const PORT = Number(process.env.PORT || 8787);
const NOTIFY_BEFORE_MINUTES = Number(process.env.NOTIFY_BEFORE_MINUTES || 5);
const LOGO_URL = process.env.PUBLIC_LOGO_URL || '';

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.CORS_ORIGIN || '*',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try { return JSON.parse(raw); } catch { return {}; }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || ''));
}

function computeNotifyAt(scheduledEndAt) {
  const end = new Date(scheduledEndAt).getTime();
  if (!Number.isFinite(end)) return null;
  return new Date(end - NOTIFY_BEFORE_MINUTES * 60_000).toISOString();
}

function normalizeStatus(job) {
  if (!job) return 'none';
  if (job.status === 'scheduled' || job.status === 'sent' || job.status === 'failed') return job.status;
  return 'none';
}

async function processJob(job) {
  if (!job || job.status !== 'scheduled') return;
  const notifyAt = new Date(job.notifyAt).getTime();
  const endAt = new Date(job.scheduledEndAt).getTime();
  const now = Date.now();
  if (!Number.isFinite(notifyAt) || !Number.isFinite(endAt)) return;
  if (now < notifyAt) return;
  // If end already passed long ago, mark failed (missed window) but keep info.
  if (now > endAt + 2 * 60_000) {
    upsertJob(job.recordId, { status: 'failed', lastError: 'La hora de salida ya pasó; no se envió la notificación.' });
    return;
  }
  if (!isValidEmail(job.guardianEmail)) {
    upsertJob(job.recordId, { status: 'failed', lastError: 'Correo del acudiente no válido.' });
    return;
  }
  // Guard: don't resend for same scheduledEndAt if already sent.
  const fresh = getJob(job.recordId);
  if (!fresh || fresh.status !== 'scheduled') return;
  if (fresh.lastSentForEndAt === fresh.scheduledEndAt) {
    upsertJob(job.recordId, { status: 'sent', sentAt: fresh.sentAt || new Date().toISOString() });
    return;
  }
  try {
    const html = renderDepartureEmail({ childName: job.childName, scheduledEndAt: job.scheduledEndAt, logoUrl: LOGO_URL });
    const time = new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'America/Bogota' }).format(new Date(job.scheduledEndAt));
    const subject = `Arenero Kids: quedan 5 minutos para la salida de ${job.childName || 'tu peque'}`;
    const text = `Arenero Kids: quedan 5 minutos para la salida de ${job.childName || 'tu peque'}. Hora programada de salida: ${time}. Si deseas ampliar 20 minutos adicionales por $5.000 COP, acércate a caja para solicitar la ampliación.`;
    await sendDepartureMail({ to: job.guardianEmail, subject, html, text });
    upsertJob(job.recordId, {
      status: 'sent',
      sentAt: new Date().toISOString(),
      lastSentForEndAt: job.scheduledEndAt,
      lastError: null,
      attempts: Number(job.attempts || 0) + 1,
    });
    console.log('[notify] sent', job.recordId, job.guardianEmail);
  } catch (err) {
    upsertJob(job.recordId, {
      status: 'failed',
      lastError: err && err.message ? String(err.message) : 'Error desconocido al enviar correo.',
      attempts: Number(job.attempts || 0) + 1,
    });
    console.error('[notify] failed', job.recordId, err?.message || err);
  }
}

async function tick() {
  const jobs = listJobs().filter((j) => j.status === 'scheduled');
  for (const job of jobs) {
    await processJob(job);
  }
}

function scheduleJob({ recordId, childName, guardianEmail, scheduledEndAt }) {
  if (!recordId || !scheduledEndAt) return { ok: false, error: 'Datos incompletos.' };
  if (!isValidEmail(guardianEmail)) return { ok: false, error: 'Correo no válido.' };

  const notifyAt = computeNotifyAt(scheduledEndAt);
  if (!notifyAt) return { ok: false, error: 'Fecha de salida inválida.' };

  const existing = getJob(recordId);
  // Dedupe: if same scheduledEndAt and already scheduled/sent for that same end time, keep.
  if (existing && existing.scheduledEndAt === scheduledEndAt) {
    if (existing.status === 'sent' && existing.lastSentForEndAt === scheduledEndAt) {
      return { ok: true, job: existing, deduped: true };
    }
    if (existing.status === 'scheduled' && existing.notifyAt === notifyAt) {
      return { ok: true, job: existing, deduped: true };
    }
  }

  // If previously sent for a different end time and now a new end time comes (extension), schedule new notice.
  const endMs = new Date(scheduledEndAt).getTime();
  if (Date.now() > endMs + 2 * 60_000) {
    const job = upsertJob(recordId, {
      childName,
      guardianEmail,
      scheduledEndAt,
      notifyAt,
      status: 'failed',
      lastError: 'La hora de salida ya pasó; no se programó la notificación.',
    });
    return { ok: true, job };
  }

  const job = upsertJob(recordId, {
    childName,
    guardianEmail,
    scheduledEndAt,
    notifyAt,
    status: 'scheduled',
    lastError: null,
    cancelledAt: null,
    cancelReason: null,
    // keep sentAt/lastSentForEndAt history; new scheduledEndAt means new notification cycle
  });
  console.log('[notify] scheduled', recordId, 'notifyAt', notifyAt);
  return { ok: true, job };
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return json(res, 204, { ok: true });

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return json(res, 200, { ok: true, smtpConfigured: isConfigured(), now: new Date().toISOString() });
    }

    if (req.method === 'GET' && url.pathname === '/api/notifications/status') {
      const ids = String(url.searchParams.get('recordIds') || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const items = ids.map((id) => {
        const job = getJob(id);
        return {
          recordId: id,
          status: normalizeStatus(job),
          scheduledFor: job?.notifyAt || null,
          sentAt: job?.sentAt || null,
          error: job?.lastError || null,
        };
      });
      return json(res, 200, { items });
    }

    if (req.method === 'POST' && url.pathname === '/api/notifications/schedule') {
      const body = await readBody(req);
      const result = scheduleJob({
        recordId: String(body.recordId || ''),
        childName: String(body.childName || ''),
        guardianEmail: String(body.guardianEmail || '').trim().toLowerCase(),
        scheduledEndAt: String(body.scheduledEndAt || ''),
      });
      return json(res, result.ok ? 200 : 400, result);
    }

    if (req.method === 'POST' && url.pathname === '/api/notifications/cancel') {
      const body = await readBody(req);
      const recordId = String(body.recordId || '');
      if (!recordId) return json(res, 400, { ok: false, error: 'recordId requerido.' });
      const existing = getJob(recordId);
      if (existing) {
        upsertJob(recordId, {
          status: 'none',
          cancelledAt: new Date().toISOString(),
          cancelReason: String(body.reason || 'cancelled'),
          lastError: null,
        });
      }
      return json(res, 200, { ok: true });
    }

    if (req.method === 'POST' && url.pathname === '/api/notifications/retry') {
      const body = await readBody(req);
      const recordId = String(body.recordId || '');
      const existing = getJob(recordId);
      if (!existing) return json(res, 404, { ok: false, error: 'No hay notificación para este registro.' });
      if (!existing.guardianEmail || !existing.scheduledEndAt) {
        return json(res, 400, { ok: false, error: 'La notificación no tiene datos suficientes.' });
      }
      const notifyAt = computeNotifyAt(existing.scheduledEndAt);
      upsertJob(recordId, {
        status: 'scheduled',
        notifyAt,
        lastError: null,
        cancelledAt: null,
        cancelReason: null,
      });
      // if due now, tick soon
      setTimeout(() => { void tick(); }, 200);
      return json(res, 200, { ok: true });
    }

    return json(res, 404, { ok: false, error: 'No encontrado' });
  } catch (err) {
    console.error('[server] error', err);
    return json(res, 500, { ok: false, error: 'Error interno del servidor.' });
  }
});

// Recover pending notifications on startup
void tick();
setInterval(() => { void tick(); }, 15_000);

server.listen(PORT, () => {
  console.log(`[notifications] server listening on http://localhost:${PORT}`);
  console.log(`[notifications] smtp configured: ${isConfigured() ? 'yes' : 'no'}`);
});
