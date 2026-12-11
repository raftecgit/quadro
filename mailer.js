// Envio leve de e-mails sem dependências externas: suporta Resend (HTTP) ou SMTP (STARTTLS 587 / TLS 465)
import net from 'node:net';
import tls from 'node:tls';

const {
  RESEND_API_KEY = '',
  SMTP_HOST = '',
  SMTP_PORT = '587',
  SMTP_USER = '',
  SMTP_PASS = '',
  SMTP_SECURE = '',
  MAIL_FROM = '',
} = process.env;

export function mailConfigured() {
  return Boolean((RESEND_API_KEY && MAIL_FROM) || (SMTP_HOST && SMTP_USER && SMTP_PASS));
}

function b64(s) {
  return Buffer.from(String(s), 'utf8').toString('base64');
}

function readSmtpResp(sock) {
  return new Promise((resolve, reject) => {
    let buf = '';
    const onData = (chunk) => {
      buf += chunk.toString('utf8');
      const lines = buf.split('\r\n');
      for (let i = 0; i < lines.length - 1; i++) {
        const line = lines[i];
        if (/^\d{3} /.test(line)) {
          cleanup();
          const code = Number(line.slice(0, 3));
          if (code >= 400) return reject(new Error(`SMTP ${code}: ${line.slice(4)}`));
          return resolve({ code, text: buf });
        }
      }
    };
    const onErr = (err) => { cleanup(); reject(err); };
    const onEnd = () => { cleanup(); reject(new Error('Conexão SMTP encerrada inesperadamente.')); };
    const timer = setTimeout(() => { cleanup(); reject(new Error('Timeout na resposta SMTP.')); }, 15000);
    function cleanup() {
      clearTimeout(timer);
      sock.off('data', onData);
      sock.off('error', onErr);
      sock.off('end', onEnd);
    }
    sock.on('data', onData);
    sock.on('error', onErr);
    sock.on('end', onEnd);
  });
}

async function smtpCmd(sock, cmd) {
  sock.write(cmd + '\r\n');
  return readSmtpResp(sock);
}

async function sendViaSmtp({ to, subject, text, html }) {
  const port = Number(SMTP_PORT) || 587;
  const implicitTls = SMTP_SECURE === 'true' || port === 465;
  const from = MAIL_FROM || SMTP_USER;
  const fromEmail = (from.match(/<([^>]+)>/) || [, from])[1].trim();

  let sock = await new Promise((resolve, reject) => {
    const s = implicitTls
      ? tls.connect({ host: SMTP_HOST, port, servername: SMTP_HOST, timeout: 15000 })
      : net.connect({ host: SMTP_HOST, port, timeout: 15000 });
    const onOk = () => { s.off('error', onErr); resolve(s); };
    const onErr = (e) => { s.destroy(); reject(e); };
    s.once(implicitTls ? 'secureConnect' : 'connect', onOk);
    s.once('error', onErr);
  });

  try {
    await readSmtpResp(sock);
    await smtpCmd(sock, 'EHLO quadro-equipe');
    if (!implicitTls) {
      await smtpCmd(sock, 'STARTTLS');
      sock = await new Promise((resolve, reject) => {
        const ts = tls.connect({ socket: sock, servername: SMTP_HOST });
        ts.once('secureConnect', () => resolve(ts));
        ts.once('error', reject);
      });
      await smtpCmd(sock, 'EHLO quadro-equipe');
    }
    await smtpCmd(sock, 'AUTH LOGIN');
    await smtpCmd(sock, b64(SMTP_USER));
    await smtpCmd(sock, b64(SMTP_PASS));
    await smtpCmd(sock, `MAIL FROM:<${fromEmail}>`);
    await smtpCmd(sock, `RCPT TO:<${to}>`);
    await smtpCmd(sock, 'DATA');

    const boundary = 'qe_' + Math.random().toString(36).slice(2);
    const encSubj = `=?UTF-8?B?${b64(subject)}?=`;
    const body = [
      `From: ${from}`,
      `To: <${to}>`,
      `Subject: ${encSubj}`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      b64(text),
      `--${boundary}`,
      'Content-Type: text/html; charset="UTF-8"',
      'Content-Transfer-Encoding: base64',
      '',
      b64(html || text.replace(/\n/g, '<br>')),
      `--${boundary}--`,
      '.',
    ].join('\r\n');
    await smtpCmd(sock, body);
    await smtpCmd(sock, 'QUIT').catch(() => {});
  } finally {
    sock.destroy();
  }
}

export async function sendMail({ to, subject, text, html }) {
  if (!mailConfigured()) throw new Error('E-mail não configurado no servidor.');
  if (RESEND_API_KEY && MAIL_FROM) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${RESEND_API_KEY}` },
      body: JSON.stringify({ from: MAIL_FROM, to: [to], subject, text, html }),
      signal: AbortSignal.timeout(15000),
    });
    if (!r.ok) {
      const errTxt = await r.text().catch(() => '');
      throw new Error(`Resend HTTP ${r.status}: ${errTxt.slice(0, 200)}`);
    }
    return;
  }
  await sendViaSmtp({ to, subject, text, html });
}
