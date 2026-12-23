export function renderDepartureEmail({ childName, scheduledEndAt, logoUrl }) {
  const date = new Date(scheduledEndAt);
  const time = new Intl.DateTimeFormat('es-CO', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'America/Bogota' }).format(date);
  const safeName = escapeHtml(childName || 'tu peque');
  const logo = logoUrl || '';
  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Aviso de salida - Arenero Kids</title>
</head>
<body style="margin:0;padding:0;background:#FFF7E6;font-family:Arial,Helvetica,sans-serif;color:#3D1F14;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF7E6;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;background:#FFFDF8;border:2px solid #F0D79A;border-radius:24px;overflow:hidden;">
          <tr>
            <td style="padding:24px 24px 12px;text-align:center;background:linear-gradient(180deg,#FFF3C9 0%,#FFFDF8 100%);">
              ${logo ? `<img src="${logo}" alt="Arenero Kids" width="140" style="display:block;margin:0 auto 10px;max-width:140px;height:auto;" />` : '<div style="font-size:28px;font-weight:800;color:#D7267A;">Arenero Kids</div>'}
              <div style="display:inline-block;padding:6px 14px;background:#FFDC00;border-radius:999px;font-size:12px;font-weight:800;color:#3D1F14;">Aviso de salida</div>
              <h1 style="margin:14px 0 6px;font-size:26px;line-height:1.2;color:#3D1F14;">¡Quedan 5 minutos!</h1>
              <p style="margin:0;font-size:15px;line-height:1.6;color:#6B4A3A;">Te avisamos con cariño para que puedas acercarte con calma.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:10px 24px 24px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFFFFF;border:1px solid #F1E2BE;border-radius:18px;">
                <tr>
                  <td style="padding:20px;">
                    <p style="margin:0 0 12px;font-size:16px;line-height:1.6;">Hola,</p>
                    <p style="margin:0 0 12px;font-size:16px;line-height:1.7;">El tiempo de juego de <strong style="color:#D7267A;">${safeName}</strong> está por terminar. <strong>Quedan 5 minutos</strong> para la hora programada de salida.</p>
                    <p style="margin:0 0 18px;font-size:16px;line-height:1.7;">Hora programada de salida: <strong style="font-size:18px;color:#3D1F14;">${escapeHtml(time)}</strong></p>
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFF8DD;border:1px solid #F3D774;border-radius:16px;">
                      <tr>
                        <td style="padding:16px 18px;">
                          <p style="margin:0 0 6px;font-size:15px;line-height:1.6;font-weight:800;color:#3D1F14;">¿Quiere seguir jugando?</p>
                          <p style="margin:0;font-size:15px;line-height:1.7;color:#5A3A2D;">Puedes ampliar <strong>20 minutos adicionales por $5.000 COP</strong>. Solo acércate a caja para solicitar la ampliación.</p>
                        </td>
                      </tr>
                    </table>
                    <p style="margin:18px 0 0;font-size:14px;line-height:1.7;color:#6B4A3A;">Este mensaje es únicamente informativo sobre el servicio en Arenero Kids.</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px 24px;text-align:center;color:#8A6A5A;font-size:12px;line-height:1.6;">
              <strong style="color:#D7267A;">Arenero Kids</strong><br/>
              Centro comercial Viva, Barranquilla
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
