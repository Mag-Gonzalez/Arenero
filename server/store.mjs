import fs from 'node:fs';
import path from 'node:path';

const DATA_DIR = path.join(process.cwd(), 'server', 'data');
const DATA_FILE = path.join(DATA_DIR, 'notifications.json');

function ensure() {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify({ jobs: {} }, null, 2));
  }
}

function read() {
  ensure();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (!data || typeof data !== 'object' || !data.jobs) return { jobs: {} };
    return data;
  } catch {
    return { jobs: {} };
  }
}

function write(data) {
  ensure();
  const tmp = DATA_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

export function getJob(recordId) {
  const data = read();
  return data.jobs[recordId] || null;
}

export function listJobs() {
  const data = read();
  return Object.values(data.jobs);
}

export function upsertJob(recordId, patch) {
  const data = read();
  const prev = data.jobs[recordId] || { recordId };
  data.jobs[recordId] = { ...prev, ...patch, recordId, updatedAt: new Date().toISOString() };
  write(data);
  return data.jobs[recordId];
}

export function setJob(recordId, job) {
  const data = read();
  data.jobs[recordId] = { ...job, recordId, updatedAt: new Date().toISOString() };
  write(data);
  return data.jobs[recordId];
}
