import express from 'express';
import session from 'express-session';
import connectPg from 'connect-pg-simple';
import bcrypt from 'bcryptjs';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, q, tx } from './db.js';
import { mailConfigured, sendMail } from './mailer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const {
  PORT = '3000',
  HOST = '127.0.0.1',
  SESSION_SECRET,
  INVITE_CODE = '',
  COOKIE_SECURE = 'false',
  TRUST_PROXY = 'false',
  EVOLUTION_API_URL = '',
  EVOLUTION_API_KEY = '',
  EVOLUTION_INSTANCE = 'quadro-raftec',
  APP_URL = '',
} = process.env;

if (!SESSION_SECRET || SESSION_SECRET.length < 16) {
  console.error('Defina SESSION_SECRET no .env (use: openssl rand -hex 32)');
  process.exit(1);
}

const LABEL_KEYS = ['green', 'yellow', 'orange', 'red', 'purple', 'blue', 'rose', 'teal'];
const TINTS = ['mar', 'musgo', 'ameixa', 'argila', 'grafite'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const STEP = 1024;

/* ---------- Utilidades ---------- */
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const bad = (msg) => new HttpError(400, msg);
const notFound = () => new HttpError(404, 'Não encontrado. Talvez tenha sido excluído por outra pessoa.');
const forbidden = (msg = 'Você não tem permissão para isso.') => new HttpError(403, msg);
const a = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

function text(v, max, name, { required = true, allowEmpty = false, trim = true } = {}) {
  if (v === undefined || v === null) {
    if (required) throw bad(`${name} é obrigatório.`);
    return undefined;
  }
  if (typeof v !== 'string') throw bad(`${name} inválido.`);
  const t = trim ? v.trim() : v;
  if (!t.trim() && !allowEmpty) throw bad(`${name} não pode ficar vazio.`);
  if (t.length > max) throw bad(`${name} pode ter no máximo ${max} caracteres.`);
  return t;
}
function num(v, name) {
  if (typeof v !== 'number' || !Number.isFinite(v)) throw bad(`${name} inválido.`);
  return v;
}
function bool(v, name) {
  if (typeof v !== 'boolean') throw bad(`${name} inválido.`);
  return v;
}
function optId(v) {
  if (v === undefined || v === null) return crypto.randomUUID();
  if (typeof v !== 'string' || !UUID_RE.test(v)) throw bad('Identificador inválido.');
  return v.toLowerCase();
}
const sha256 = (s) => crypto.createHash('sha256').update(String(s)).digest('hex');
function safeEqual(x, y) {
  const ax = crypto.createHash('sha256').update(String(x)).digest();
  const ay = crypto.createHash('sha256').update(String(y)).digest();
  return crypto.timingSafeEqual(ax, ay);
}

const mapUser = (r) => ({ id: r.id, name: r.name, email: r.email, phone: r.phone || '', isAdmin: r.is_admin, active: r.active });
const mapBoard = (r) => ({ id: r.id, name: r.name, tint: r.tint, labels: r.labels || {}, order: r.position, createdBy: r.created_by });
const mapList = (r) => ({ id: r.id, title: r.title, order: r.position });
const mapCard = (r) => ({
  id: r.id, boardId: r.board_id, listId: r.list_id, title: r.title, desc: r.description, order: r.position,
  labels: r.labels || [], startDate: r.start_date || null, due: r.due, done: r.done, completedAt: r.completed_at || null,
  estimatedHours: r.estimated_hours != null ? Number(r.estimated_hours) : null,
  createdBy: r.created_by, createdAt: r.created_at, updatedBy: r.updated_by, updatedAt: r.updated_at,
  assignees: [], checklist: [], comments: [], attachments: [], timeLogs: [],
});
const isDoneListTitle = (t) => /conclu[ií]d|finaliz|entregue|feito|\bdone\b/i.test(String(t || ''));
const SAFE_INLINE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
const fmtDateBR = (s) => (s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? `${s.slice(8, 10)}/${s.slice(5, 7)}/${s.slice(0, 4)}` : '');
function normalizePhone(raw) {
  let d = String(raw || '').replace(/\D/g, '');
  if (!d) return '';
  if (d.startsWith('0')) d = d.replace(/^0+/, '');
  if (d.length === 10 || d.length === 11) d = '55' + d;
  if (d.length < 10 || d.length > 15) throw bad('Telefone inválido. Use DDD + número (ex.: 11999999999 ou 5511999999999).');
  return d;
}
const WA_DEFAULT_SETTINGS = {
  enabled: true,
  notifyAssign: true,
  notifyComment: true,
  notifyDueDaily: false,
  dailyHour: '08:30',
  lastDailyDate: '',
};
async function getWaSettings() {
  try {
    const r = await q(`SELECT value FROM app_settings WHERE key = 'whatsapp'`);
    return { ...WA_DEFAULT_SETTINGS, ...(r.rows[0]?.value || {}) };
  } catch {
    return { ...WA_DEFAULT_SETTINGS };
  }
}
async function saveWaSettings(patch) {
  const next = { ...(await getWaSettings()), ...patch };
  await q(
    `INSERT INTO app_settings (key, value, updated_at) VALUES ('whatsapp', $1::jsonb, now())
     ON CONFLICT (key) DO UPDATE SET value = $1::jsonb, updated_at = now()`,
    [JSON.stringify(next)],
  );
  return next;
}
const waConfigured = () => !!(EVOLUTION_API_URL && EVOLUTION_API_KEY);
async function evoFetch(method, endpoint, body) {
  if (!waConfigured()) throw new HttpError(503, 'Evolution API não configurada no servidor.');
  const base = EVOLUTION_API_URL.replace(/\/+$/, '');
  const r = await fetch(`${base}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json', apikey: EVOLUTION_API_KEY },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(15000),
  });
  let data = null;
  try { data = await r.json(); } catch {}
  if (!r.ok) {
    const msg = data?.response?.message || data?.message || data?.error || `Evolution API HTTP ${r.status}`;
    const err = new Error(Array.isArray(msg) ? msg.join(', ') : String(msg));
    err.status = r.status;
    err.data = data;
    throw err;
  }
  return data;
}
async function getWaState() {
  if (!waConfigured()) return 'unconfigured';
  try {
    const d = await evoFetch('GET', `/instance/connectionState/${encodeURIComponent(EVOLUTION_INSTANCE)}`);
    return d?.instance?.state || d?.state || 'close';
  } catch (e) {
    if (e.status === 404) return 'not_created';
    return 'error';
  }
}
async function sendWhatsApp({ senderId = null, userId = null, cardId = null, phone, recipient = '', message, kind = 'manual' }) {
  const cleanPhone = normalizePhone(phone);
  if (!cleanPhone) throw bad('Destinatário sem telefone cadastrado.');
  const cleanMsg = text(message, 4000, 'Mensagem');
  let status = 'sent';
  let error = '';
  try {
    await evoFetch('POST', `/message/sendText/${encodeURIComponent(EVOLUTION_INSTANCE)}`, {
      number: cleanPhone,
      text: cleanMsg,
    });
  } catch (e) {
    status = 'error';
    error = e.message || 'Falha ao enviar mensagem.';
  }
  const id = crypto.randomUUID();
  const r = await q(
    `INSERT INTO whatsapp_messages (id, sender_id, user_id, card_id, phone, recipient, message, kind, status, error)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
    [id, senderId, userId, cardId, cleanPhone, recipient, cleanMsg, kind, status, error.slice(0, 500)],
  );
  const row = r.rows[0];
  return {
    id: row.id, senderId: row.sender_id, userId: row.user_id, cardId: row.card_id,
    phone: row.phone, recipient: row.recipient, message: row.message,
    kind: row.kind, status: row.status, error: row.error, at: row.created_at,
  };
}
async function notifyAssigneesAuto({ cardId, userIds, actorName }) {
  try {
    if (!waConfigured() || !userIds.length) return;
    const cfg = await getWaSettings();
    if (!cfg.enabled || !cfg.notifyAssign) return;
    if ((await getWaState()) !== 'open') return;
    const [cardRes, usersRes] = await Promise.all([
      q(`SELECT c.title, c.due, b.name AS board_name, l.title AS list_title
         FROM cards c JOIN boards b ON b.id = c.board_id JOIN lists l ON l.id = c.list_id WHERE c.id = $1`, [cardId]),
      q(`SELECT id, name, phone FROM users WHERE id = ANY($1::uuid[]) AND active = true AND phone <> ''`, [userIds]),
    ]);
    if (!cardRes.rowCount || !usersRes.rowCount) return;
    const c = cardRes.rows[0];
    const dueTxt = c.due ? `\nEntrega: ${fmtDateBR(c.due)}` : '';
    const linkTxt = APP_URL ? `\n${APP_URL}` : '';
    const msg = `📌 *Novo cartão atribuído*\n*${c.title}*\nQuadro: ${c.board_name} · Lista: ${c.list_title}${dueTxt}\nPor: ${actorName}${linkTxt}`;
    for (const u of usersRes.rows) {
      await sendWhatsApp({ userId: u.id, cardId, phone: u.phone, recipient: u.name, message: msg, kind: 'assign' }).catch(() => {});
    }
  } catch (e) { console.error('Erro alerta WhatsApp (assign):', e.message); }
}
async function notifyCommentAuto({ cardId, actorId, actorName, commentText }) {
  try {
    if (!waConfigured()) return;
    const cfg = await getWaSettings();
    if (!cfg.enabled || !cfg.notifyComment) return;
    if ((await getWaState()) !== 'open') return;
    const [cardRes, usersRes] = await Promise.all([
      q(`SELECT c.title, b.name AS board_name FROM cards c JOIN boards b ON b.id = c.board_id WHERE c.id = $1`, [cardId]),
      q(`SELECT u.id, u.name, u.phone FROM card_assignees a JOIN users u ON u.id = a.user_id
         WHERE a.card_id = $1 AND u.id <> $2 AND u.active = true AND u.phone <> ''`, [cardId, actorId]),
    ]);
    if (!cardRes.rowCount || !usersRes.rowCount) return;
    const c = cardRes.rows[0];
    const cleanText = commentText.replace(/!\[([^\]]*)\]\(\/api\/attachments\/[0-9a-f-]{36}\)/gi, (_, nm) => `[Imagem: ${nm || 'print'}]`);
    const snippet = cleanText.length > 260 ? cleanText.slice(0, 257) + '…' : cleanText;
    const linkTxt = APP_URL ? `\n${APP_URL}` : '';
    const msg = `💬 *Novo comentário em "${c.title}"* (${c.board_name})\n*${actorName}:* ${snippet}${linkTxt}`;
    for (const u of usersRes.rows) {
      await sendWhatsApp({ senderId: actorId, userId: u.id, cardId, phone: u.phone, recipient: u.name, message: msg, kind: 'comment' }).catch(() => {});
    }
  } catch (e) { console.error('Erro alerta WhatsApp (comment):', e.message); }
}
function brNowParts() {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date());
  const g = (t) => parts.find((p) => p.type === t)?.value || '';
  return { date: `${g('year')}-${g('month')}-${g('day')}`, hm: `${g('hour')}:${g('minute')}` };
}
async function sendDailyDigest(senderId = null) {
  if (!waConfigured()) throw new HttpError(503, 'Evolution API não configurada.');
  if ((await getWaState()) !== 'open') throw new HttpError(409, 'WhatsApp não está conectado. Escaneie o QR Code primeiro.');
  const { date: today } = brNowParts();
  const [usersRes, cardsRes] = await Promise.all([
    q(`SELECT id, name, phone FROM users WHERE active = true AND phone <> '' ORDER BY name`),
    q(`SELECT c.id, c.title, c.due, c.done, b.name AS board_name, l.title AS list_title, a.user_id
       FROM cards c
       JOIN boards b ON b.id = c.board_id
       JOIN lists l ON l.id = c.list_id
       JOIN card_assignees a ON a.card_id = c.id
       WHERE c.done = false AND c.due IS NOT NULL AND c.due <= $1
       ORDER BY c.due`, [today]),
  ]);
  const byUser = new Map();
  for (const r of cardsRes.rows) {
    if (isDoneListTitle(r.list_title)) continue;
    if (!byUser.has(r.user_id)) byUser.set(r.user_id, []);
    byUser.get(r.user_id).push(r);
  }
  let sent = 0;
  let failed = 0;
  const linkTxt = APP_URL ? `\n\nAcesse: ${APP_URL}` : '';
  for (const u of usersRes.rows) {
    const items = byUser.get(u.id);
    if (!items || !items.length) continue;
    const late = items.filter((x) => x.due < today);
    const dueToday = items.filter((x) => x.due === today);
    const lines = [`☀️ *Resumo de prazos — ${u.name}*`];
    if (late.length) {
      lines.push(`\n🔴 *Atrasados (${late.length}):*`);
      late.slice(0, 8).forEach((x) => lines.push(`• ${x.title} (${x.board_name} — ${fmtDateBR(x.due)})`));
    }
    if (dueToday.length) {
      lines.push(`\n🟡 *Vencem hoje (${dueToday.length}):*`);
      dueToday.slice(0, 8).forEach((x) => lines.push(`• ${x.title} (${x.board_name})`));
    }
    const res = await sendWhatsApp({
      senderId, userId: u.id, phone: u.phone, recipient: u.name,
      message: lines.join('\n') + linkTxt, kind: 'daily',
    });
    if (res.status === 'sent') sent++; else failed++;
    await new Promise((r) => setTimeout(r, 350));
  }
  return { sent, failed };
}
async function logActivity(c, cardId, userId, action, detail = '') {
  await c.query(
    'INSERT INTO card_activities (id, card_id, user_id, action, detail) VALUES ($1, $2, $3, $4, $5)',
    [crypto.randomUUID(), cardId, userId || null, action, String(detail || '').slice(0, 500)],
  );
}

/* ---------- Tempo real (Server-Sent Events) ---------- */
const clients = new Set();
function emit(event, data, origin) {
  const payload = `event: ${event}\ndata: ${JSON.stringify({ ...data, origin: origin || null })}\n\n`;
  for (const c of clients) c.res.write(payload);
}
const originOf = (req) => {
  const v = req.get('X-Client-Id');
  return v && v.length <= 64 ? v : null;
};
const boardChanged = (req, boardId) => emit('board', { boardId }, originOf(req));

/* ---------- App ---------- */
const app = express();
app.disable('x-powered-by');
if (TRUST_PROXY === 'true') app.set('trust proxy', 1);

app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'same-origin',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data:",
      "connect-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  });
  next();
});

const PgStore = connectPg(session);
app.use(session({
  store: new PgStore({ pool, tableName: 'session', pruneSessionInterval: 60 * 60 }),
  name: 'qe.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  rolling: true,
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: COOKIE_SECURE === 'true',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  },
}));

const jsonSmall = express.json({ limit: '200kb' });
const jsonLarge = express.json({ limit: '12mb' });
app.use((req, res, next) => (req.method === 'POST' && /^\/api\/cards\/[^/]+\/attachments$/.test(req.path) ? jsonLarge : jsonSmall)(req, res, next));

// Proteção contra requisições forjadas: alterações só com JSON (navegadores não enviam JSON entre sites sem permissão)
app.use('/api', (req, res, next) => {
  if (['POST', 'PATCH', 'PUT'].includes(req.method) && !req.is('application/json')) {
    return res.status(415).json({ error: 'Envie os dados em JSON.' });
  }
  next();
});

app.param('id', (req, res, next, id) => {
  if (!UUID_RE.test(id)) return next(notFound());
  next();
});

/* ---------- Autenticação ---------- */
const attempts = new Map();
const WINDOW = 15 * 60 * 1000;
function isLimited(key) {
  const x = attempts.get(key);
  return !!x && Date.now() - x.t < WINDOW && x.n >= 10;
}
function noteFailure(key) {
  const x = attempts.get(key);
  if (!x || Date.now() - x.t > WINDOW) attempts.set(key, { n: 1, t: Date.now() });
  else x.n++;
}
setInterval(() => {
  const now = Date.now();
  for (const [k, x] of attempts) if (now - x.t > WINDOW) attempts.delete(k);
}, WINDOW).unref();

const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), 12);
const regenerate =(req) => new Promise((res, rej) => req.session.regenerate((e) => (e ? rej(e) : res())));

const requireAuth = a(async (req, res, next) => {
  const uid = req.session.userId;
  if (!uid) throw new HttpError(401, 'Faça login para continuar.');
  const r = await q('SELECT id, name, email, phone, is_admin, active FROM users WHERE id = $1', [uid]);
  if (!r.rowCount || !r.rows[0].active) {
    req.session.destroy(() => {});
    throw new HttpError(401, 'Faça login para continuar.');
  }
  req.user = mapUser(r.rows[0]);
  next();
});
const requireAdmin = (req, res, next) => {
  if (!req.user?.isAdmin) return next(forbidden('Acesso restrito a administradores.'));
  next();
};

app.get('/api/config', a(async (req, res) => {
  const r = await q('SELECT EXISTS (SELECT 1 FROM users) AS has');
  res.json({
    inviteRequired: !!INVITE_CODE,
    hasUsers: r.rows[0].has,
    recovery: { whatsapp: waConfigured(), email: mailConfigured() },
  });
}));

app.post('/api/auth/register', a(async (req, res) => {
  const key = 'reg:' + req.ip;
  if (isLimited(key)) throw new HttpError(429, 'Muitas tentativas. Aguarde alguns minutos.');
  const name = text(req.body.name, 80, 'Nome');
  const email = text(req.body.email, 200, 'E-mail').toLowerCase();
  const password = text(req.body.password, 200, 'Senha', { trim: false });
  if (!EMAIL_RE.test(email)) throw bad('E-mail inválido.');
  if (password.length < 8) throw bad('A senha precisa ter pelo menos 8 caracteres.');
  if (INVITE_CODE && !safeEqual(req.body.inviteCode || '', INVITE_CODE)) {
    noteFailure(key);
    throw forbidden('Código de convite incorreto. Peça o código a quem administra o quadro.');
  }
  const hash = await bcrypt.hash(password, 12);
  const id = crypto.randomUUID();
  let row;
  try {
    row = await tx(async (c) => {
      await c.query('LOCK TABLE users IN SHARE ROW EXCLUSIVE MODE');
      const first = (await c.query('SELECT NOT EXISTS (SELECT 1 FROM users) AS first')).rows[0].first;
      const r = await c.query(
        'INSERT INTO users (id, email, name, password_hash, is_admin) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, is_admin, active',
        [id, email, name, hash, first],
      );
      return r.rows[0];
    });
  } catch (e) {
    if (e.code === '23505') throw new HttpError(409, 'Já existe uma conta com esse e-mail.');
    throw e;
  }
  await regenerate(req);
  req.session.userId = row.id;
  emit('users', {});
  res.status(201).json(mapUser(row));
}));

app.post('/api/auth/login', a(async (req, res) => {
  const key = 'login:' + req.ip;
  if (isLimited(key)) throw new HttpError(429, 'Muitas tentativas. Aguarde alguns minutos.');
  const email = text(req.body.email, 200, 'E-mail').toLowerCase();
  const password = text(req.body.password, 200, 'Senha', { trim: false });
  const r = await q('SELECT id, name, email, phone, is_admin, active, password_hash FROM users WHERE email = $1', [email]);
  const u = r.rows[0];
  // Compara mesmo quando o e-mail não existe, para não revelar quais e-mails têm conta
  const ok = await bcrypt.compare(password, u ? u.password_hash : DUMMY_HASH);
  if (!u || !ok) {
    noteFailure(key);
    throw new HttpError(401, 'E-mail ou senha incorretos.');
  }
  if (!u.active) throw forbidden('Esta conta foi desativada.');
  await regenerate(req);
  req.session.userId = u.id;
  res.json(mapUser(u));
}));

app.post('/api/auth/forgot', a(async (req, res) => {
  const key = 'forgot:' + req.ip;
  if (isLimited(key)) throw new HttpError(429, 'Muitas solicitações. Aguarde alguns minutos.');
  noteFailure(key);
  const email = text(req.body.email, 200, 'E-mail').toLowerCase();
  if (!EMAIL_RE.test(email)) throw bad('E-mail inválido.');

  const genericMsg = 'Se houver uma conta ativa com esse e-mail e um canal configurado (WhatsApp ou e-mail), enviamos um código de 6 dígitos válido por 15 minutos.';
  const uRes = await q('SELECT id, name, email, phone, active FROM users WHERE email = $1', [email]);
  const u = uRes.rows[0];
  if (!u || !u.active) return res.json({ ok: true, message: genericMsg });

  const code = String(crypto.randomInt(100000, 1000000));
  const hash = sha256(`${email}:${code}`);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
  await tx(async (c) => {
    await c.query(`UPDATE password_resets SET used_at = now() WHERE user_id = $1 AND kind = 'code' AND used_at IS NULL`, [u.id]);
    await c.query(
      `INSERT INTO password_resets (id, user_id, token_hash, kind, expires_at) VALUES ($1, $2, $3, 'code', $4)`,
      [crypto.randomUUID(), u.id, hash, expiresAt],
    );
  });

  const baseUrl = APP_URL || `${req.protocol}://${req.get('host')}`;
  const delivered = [];
  if (u.phone && waConfigured()) {
    try {
      if ((await getWaState()) === 'open') {
        const waMsg = `🔐 *Recuperação de senha — Quadro da Equipe*\n\nOlá, ${u.name}!\nSeu código de verificação é: *${code}*\n\nEle vale por 15 minutos. Se você não pediu essa troca, ignore esta mensagem.\n${baseUrl}`;
        const sent = await sendWhatsApp({ userId: u.id, phone: u.phone, recipient: u.name, message: waMsg, kind: 'recovery' });
        if (sent.status === 'sent') delivered.push('whatsapp');
      }
    } catch (e) { console.error('Falha envio código WhatsApp:', e.message); }
  }
  if (mailConfigured()) {
    try {
      await sendMail({
        to: u.email,
        subject: 'Código para redefinir sua senha — Quadro da Equipe',
        text: `Olá, ${u.name}!\n\nSeu código para redefinir a senha no Quadro da Equipe é: ${code}\n\nEle expira em 15 minutos.\nAcesse: ${baseUrl}\n\nSe você não solicitou isso, basta ignorar este e-mail.`,
        html: `<p>Olá, <b>${u.name}</b>!</p><p>Seu código para redefinir a senha no <b>Quadro da Equipe</b> é:</p><p style="font-size:28px;font-weight:bold;letter-spacing:6px;margin:16px 0">${code}</p><p>Este código expira em <b>15 minutos</b>.</p><p style="color:#666;font-size:12px">Se você não solicitou essa troca, ignore este e-mail.</p>`,
      });
      delivered.push('email');
    } catch (e) { console.error('Falha envio código E-mail:', e.message); }
  }
  if (!delivered.length) console.warn(`Recuperação de senha solicitada para ${u.email}, mas nenhum canal (WhatsApp/E-mail) pôde entregar.`);
  res.json({ ok: true, message: genericMsg });
}));

app.get('/api/auth/reset-info', a(async (req, res) => {
  const token = String(req.query.token || '').trim();
  if (!/^[0-9a-f]{40,128}$/i.test(token)) return res.json({ valid: false });
  const r = await q(
    `SELECT u.name, u.email FROM password_resets p JOIN users u ON u.id = p.user_id
     WHERE p.token_hash = $1 AND p.kind = 'link' AND p.used_at IS NULL AND p.expires_at > now() AND u.active = true`,
    [sha256(token)],
  );
  if (!r.rowCount) return res.json({ valid: false });
  res.json({ valid: true, name: r.rows[0].name, email: r.rows[0].email });
}));

app.post('/api/auth/reset', a(async (req, res) => {
  const key = 'reset:' + req.ip;
  if (isLimited(key)) throw new HttpError(429, 'Muitas tentativas. Aguarde alguns minutos.');
  const password = text(req.body.password, 200, 'Nova senha', { trim: false });
  if (password.length < 8) throw bad('A senha precisa ter pelo menos 8 caracteres.');

  const token = req.body.token ? String(req.body.token).trim() : '';
  let row;
  if (token) {
    const r = await q(
      `SELECT p.id, p.user_id, u.email FROM password_resets p JOIN users u ON u.id = p.user_id
       WHERE p.token_hash = $1 AND p.kind = 'link' AND p.used_at IS NULL AND p.expires_at > now() AND u.active = true`,
      [sha256(token)],
    );
    row = r.rows[0];
    if (!row) { noteFailure(key); throw bad('Link inválido ou expirado. Peça um novo ao administrador.'); }
  } else {
    const email = text(req.body.email, 200, 'E-mail').toLowerCase();
    const code = String(req.body.code || '').replace(/\D/g, '');
    if (!EMAIL_RE.test(email) || code.length !== 6) {
      noteFailure(key);
      throw bad('Informe o e-mail e o código de 6 dígitos.');
    }
    const r = await q(
      `SELECT p.id, p.user_id, u.email FROM password_resets p JOIN users u ON u.id = p.user_id
       WHERE u.email = $1 AND p.token_hash = $2 AND p.kind = 'code' AND p.used_at IS NULL AND p.expires_at > now() AND u.active = true`,
      [email, sha256(`${email}:${code}`)],
    );
    row = r.rows[0];
    if (!row) { noteFailure(key); throw bad('Código inválido ou expirado.'); }
  }

  const hash = await bcrypt.hash(password, 12);
  await tx(async (c) => {
    await c.query('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, row.user_id]);
    await c.query('UPDATE password_resets SET used_at = now() WHERE user_id = $1 AND used_at IS NULL', [row.user_id]);
    await c.query(`DELETE FROM "session" WHERE sess->>'userId' = $1`, [row.user_id]);
  });
  res.json({ ok: true, email: row.email });
}));

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('qe.sid');
    res.json({ ok: true });
  });
});

app.get('/api/me', requireAuth, (req, res) => res.json(req.user));

app.patch('/api/me', requireAuth, a(async (req, res) => {
  const phone = req.body.phone ? normalizePhone(req.body.phone) : '';
  const r = await q('UPDATE users SET phone = $1 WHERE id = $2 RETURNING id, name, email, phone, is_admin, active', [phone, req.user.id]);
  emit('users', {});
  res.json(mapUser(r.rows[0]));
}));

app.post('/api/me/password', requireAuth, a(async (req, res) => {
  const curPw = text(req.body.currentPassword, 200, 'Senha atual', { trim: false });
  const newPw = text(req.body.newPassword, 200, 'Nova senha', { trim: false });
  if (newPw.length < 8) throw bad('A nova senha precisa ter pelo menos 8 caracteres.');
  const r = await q('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!r.rowCount || !(await bcrypt.compare(curPw, r.rows[0].password_hash))) {
    throw bad('Senha atual incorreta.');
  }
  const hash = await bcrypt.hash(newPw, 12);
  await q('UPDATE users SET password_hash = $1 WHERE id = $2', [hash, req.user.id]);
  await q(`DELETE FROM "session" WHERE sess->>'userId' = $1 AND sid <> $2`, [req.user.id, req.sessionID]);
  res.json({ ok: true });
}));

app.get('/api/users', requireAuth, a(async (req, res) => {
  const r = await q('SELECT id, name, email, phone, is_admin, active FROM users ORDER BY name');
  res.json(r.rows.map(mapUser));
}));

/* ---------- Administração de Usuários ---------- */
app.get('/api/admin/users', requireAuth, requireAdmin, a(async (req, res) => {
  const r = await q(`
    SELECT u.id, u.name, u.email, u.phone, u.is_admin, u.active, u.created_at,
           COUNT(a.card_id)::int AS card_count
    FROM users u
    LEFT JOIN card_assignees a ON a.user_id = u.id
    GROUP BY u.id
    ORDER BY u.active DESC, u.name
  `);
  res.json(r.rows.map((x) => ({
    ...mapUser(x),
    createdAt: x.created_at,
    cardCount: x.card_count,
  })));
}));

app.post('/api/admin/users', requireAuth, requireAdmin, a(async (req, res) => {
  const name = text(req.body.name, 80, 'Nome');
  const email = text(req.body.email, 200, 'E-mail').toLowerCase();
  const password = text(req.body.password, 200, 'Senha', { trim: false });
  const phone = req.body.phone ? normalizePhone(req.body.phone) : '';
  const isAdmin = req.body.isAdmin === true;
  if (!EMAIL_RE.test(email)) throw bad('E-mail inválido.');
  if (password.length < 8) throw bad('A senha precisa ter pelo menos 8 caracteres.');
  const hash = await bcrypt.hash(password, 12);
  const id = crypto.randomUUID();
  let r;
  try {
    r = await q(
      'INSERT INTO users (id, email, name, phone, password_hash, is_admin) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, name, email, phone, is_admin, active, created_at',
      [id, email, name, phone, hash, isAdmin],
    );
  } catch (e) {
    if (e.code === '23505') throw new HttpError(409, 'Já existe uma conta com esse e-mail.');
    throw e;
  }
  emit('users', {});
  res.status(201).json({ ...mapUser(r.rows[0]), createdAt: r.rows[0].created_at, cardCount: 0 });
}));

app.patch('/api/admin/users/:id', requireAuth, requireAdmin, a(async (req, res) => {
  const targetId = req.params.id;
  const b = req.body;
  const sets = [];
  const vals = [];
  const add = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
  let killSessions = false;
  if (b.name !== undefined) add('name', text(b.name, 80, 'Nome'));
  if (b.phone !== undefined) add('phone', b.phone ? normalizePhone(b.phone) : '');
  if (b.isAdmin !== undefined) {
    const v = bool(b.isAdmin, 'Administrador');
    if (targetId === req.user.id && !v) throw bad('Você não pode remover seu próprio acesso de administrador.');
    add('is_admin', v);
  }
  if (b.active !== undefined) {
    const v = bool(b.active, 'Ativo');
    if (targetId === req.user.id && !v) throw bad('Você não pode desativar sua própria conta.');
    add('active', v);
    if (!v) killSessions = true;
  }
  if (b.password !== undefined) {
    const pw = text(b.password, 200, 'Senha', { trim: false });
    if (pw.length < 8) throw bad('A senha precisa ter pelo menos 8 caracteres.');
    add('password_hash', await bcrypt.hash(pw, 12));
    killSessions = true;
  }
  if (!sets.length) throw bad('Nada para alterar.');
  vals.push(targetId);
  const r = await q(`UPDATE users SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING id, name, email, phone, is_admin, active, created_at`, vals);
  if (!r.rowCount) throw notFound();
  if (killSessions) {
    await q(`DELETE FROM "session" WHERE sess->>'userId' = $1`, [targetId]);
  }
  emit('users', {});
  res.json({ ...mapUser(r.rows[0]), createdAt: r.rows[0].created_at });
}));

app.post('/api/admin/users/:id/reset-link', requireAuth, requireAdmin, a(async (req, res) => {
  const uRes = await q('SELECT id, name, email, phone, active FROM users WHERE id = $1', [req.params.id]);
  if (!uRes.rowCount) throw notFound();
  const u = uRes.rows[0];
  if (!u.active) throw bad('Reative a conta antes de gerar um link de redefinição.');
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);
  await tx(async (c) => {
    await c.query(`UPDATE password_resets SET used_at = now() WHERE user_id = $1 AND kind = 'link' AND used_at IS NULL`, [u.id]);
    await c.query(
      `INSERT INTO password_resets (id, user_id, token_hash, kind, expires_at) VALUES ($1, $2, $3, 'link', $4)`,
      [crypto.randomUUID(), u.id, sha256(token), expiresAt],
    );
  });
  const baseUrl = (APP_URL || `${req.protocol}://${req.get('host')}`).replace(/\/+$/, '');
  const url = `${baseUrl}/?reset=${token}`;
  let waSent = false;
  if (req.body.sendWhatsApp === true && u.phone && waConfigured() && (await getWaState()) === 'open') {
    const sent = await sendWhatsApp({
      senderId: req.user.id, userId: u.id, phone: u.phone, recipient: u.name,
      message: `🔐 *Link para definir nova senha — Quadro da Equipe*\n\nOlá, ${u.name}! Acesse o link abaixo para criar uma nova senha (válido por 24h):\n${url}`,
      kind: 'recovery',
    });
    waSent = sent.status === 'sent';
  }
  res.status(201).json({ url, expiresAt: expiresAt.toISOString(), waSent });
}));

/* ---------- Eventos em tempo real ---------- */
app.get('/api/events', requireAuth, (req, res) => {
  res.set({
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();
  res.write('retry: 3000\n\n');
  const client = { res, userId: req.user.id };
  clients.add(client);
  const ping = setInterval(() => res.write(': ping\n\n'), 25000);
  req.on('close', () => {
    clearInterval(ping);
    clients.delete(client);
  });
});

/* ---------- Quadros ---------- */
async function boardOf(table, id, c = pool) {
  const sql = {
    lists: 'SELECT board_id FROM lists WHERE id = $1',
    cards: 'SELECT board_id FROM cards WHERE id = $1',
    checklist: 'SELECT c.board_id FROM checklist_items i JOIN cards c ON c.id = i.card_id WHERE i.id = $1',
    comments: 'SELECT c.board_id FROM comments m JOIN cards c ON c.id = m.card_id WHERE m.id = $1',
  }[table];
  const r = await c.query(sql, [id]);
  if (!r.rowCount) throw notFound();
  return r.rows[0].board_id;
}

app.get('/api/boards', requireAuth, a(async (req, res) => {
  const r = await q('SELECT * FROM boards ORDER BY position, created_at');
  res.json(r.rows.map(mapBoard));
}));

app.get('/api/dashboard', requireAuth, a(async (req, res) => {
  const boardId = req.query.boardId ? String(req.query.boardId) : null;
  if (boardId && !UUID_RE.test(boardId)) throw bad('Quadro inválido.');
  const whereBoard = boardId ? 'WHERE board_id = $1' : '';
  const params = boardId ? [boardId] : [];
  const [boards, users, lists, cards, assignees, checklist, comments, timeLogs] = await Promise.all([
    q('SELECT * FROM boards ORDER BY position, created_at'),
    q('SELECT id, name, email, is_admin, active FROM users ORDER BY name'),
    q(`SELECT * FROM lists ${whereBoard} ORDER BY position`, params),
    q(`SELECT * FROM cards ${whereBoard} ORDER BY position`, params),
    boardId
      ? q('SELECT a.card_id, a.user_id FROM card_assignees a JOIN cards c ON c.id = a.card_id WHERE c.board_id = $1', params)
      : q('SELECT card_id, user_id FROM card_assignees'),
    boardId
      ? q('SELECT i.card_id, i.done FROM checklist_items i JOIN cards c ON c.id = i.card_id WHERE c.board_id = $1', params)
      : q('SELECT card_id, done FROM checklist_items'),
    boardId
      ? q('SELECT m.card_id, m.created_at FROM comments m JOIN cards c ON c.id = m.card_id WHERE c.board_id = $1', params)
      : q('SELECT card_id, created_at FROM comments'),
    boardId
      ? q('SELECT t.id, t.card_id, t.user_id, t.hours, t.work_date, t.note FROM card_time_logs t JOIN cards c ON c.id = t.card_id WHERE c.board_id = $1', params)
      : q('SELECT id, card_id, user_id, hours, work_date, note FROM card_time_logs'),
  ]);
  const byId = new Map(cards.rows.map((r) => [r.id, { ...mapCard(r), checklistTotal: 0, checklistDone: 0, commentsCount: 0, lastCommentAt: null, loggedHours: 0 }]));
  for (const r of assignees.rows) byId.get(r.card_id)?.assignees.push(r.user_id);
  for (const r of checklist.rows) {
    const c = byId.get(r.card_id);
    if (c) { c.checklistTotal++; if (r.done) c.checklistDone++; }
  }
  for (const r of comments.rows) {
    const c = byId.get(r.card_id);
    if (c) {
      c.commentsCount++;
      if (!c.lastCommentAt || String(r.created_at) > String(c.lastCommentAt)) c.lastCommentAt = r.created_at;
    }
  }
  for (const r of timeLogs.rows) {
    const c = byId.get(r.card_id);
    const hrs = Number(r.hours) || 0;
    if (c) {
      c.loggedHours = Math.round((c.loggedHours + hrs) * 100) / 100;
      c.timeLogs.push({ id: r.id, by: r.user_id, hours: hrs, date: r.work_date, note: r.note });
    }
  }
  res.json({
    boards: boards.rows.map(mapBoard),
    users: users.rows.map(mapUser),
    lists: lists.rows.map((r) => ({ ...mapList(r), boardId: r.board_id })),
    cards: [...byId.values()],
    generatedAt: new Date().toISOString(),
  });
}));

app.get('/api/my-tasks', requireAuth, a(async (req, res) => {
  const scope = String(req.query.scope || 'assigned');
  let sql;
  let params = [];
  if (scope === 'created') {
    sql = 'SELECT * FROM cards WHERE created_by = $1 ORDER BY due NULLS LAST, position';
    params = [req.user.id];
  } else if (scope === 'unassigned') {
    sql = 'SELECT c.* FROM cards c WHERE NOT EXISTS (SELECT 1 FROM card_assignees a WHERE a.card_id = c.id) ORDER BY c.due NULLS LAST, c.position';
  } else {
    sql = 'SELECT c.* FROM cards c JOIN card_assignees a ON a.card_id = c.id WHERE a.user_id = $1 ORDER BY c.due NULLS LAST, c.position';
    params = [req.user.id];
  }
  const [boards, lists, cards] = await Promise.all([
    q('SELECT * FROM boards ORDER BY position, created_at'),
    q('SELECT * FROM lists ORDER BY position'),
    q(sql, params),
  ]);
  const cardIds = cards.rows.map((r) => r.id);
  const byId = new Map(cards.rows.map((r) => [r.id, { ...mapCard(r), checklistTotal: 0, checklistDone: 0, attachmentsCount: 0, commentsCount: 0, loggedHours: 0 }]));
  if (cardIds.length) {
    const [assignees, checklist, attachments, comments, timeLogs] = await Promise.all([
      q('SELECT card_id, user_id FROM card_assignees WHERE card_id = ANY($1::uuid[])', [cardIds]),
      q('SELECT card_id, done FROM checklist_items WHERE card_id = ANY($1::uuid[])', [cardIds]),
      q('SELECT card_id FROM card_attachments WHERE card_id = ANY($1::uuid[])', [cardIds]),
      q('SELECT card_id FROM comments WHERE card_id = ANY($1::uuid[])', [cardIds]),
      q('SELECT card_id, hours FROM card_time_logs WHERE card_id = ANY($1::uuid[])', [cardIds]),
    ]);
    for (const r of assignees.rows) byId.get(r.card_id)?.assignees.push(r.user_id);
    for (const r of checklist.rows) { const c = byId.get(r.card_id); if (c) { c.checklistTotal++; if (r.done) c.checklistDone++; } }
    for (const r of attachments.rows) { const c = byId.get(r.card_id); if (c) c.attachmentsCount++; }
    for (const r of comments.rows) { const c = byId.get(r.card_id); if (c) c.commentsCount++; }
    for (const r of timeLogs.rows) { const c = byId.get(r.card_id); if (c) c.loggedHours = Math.round((c.loggedHours + Number(r.hours || 0)) * 100) / 100; }
  }
  res.json({
    boards: boards.rows.map(mapBoard),
    lists: lists.rows.map((r) => ({ ...mapList(r), boardId: r.board_id })),
    cards: [...byId.values()],
  });
}));

app.post('/api/boards', requireAuth, a(async (req, res) => {
  const name = text(req.body.name, 80, 'Nome do quadro');
  const id = optId(req.body.id);
  const board = await tx(async (c) => {
    const pos = (await c.query('SELECT COALESCE(MAX(position), 0) + $1 AS p FROM boards', [STEP])).rows[0].p;
    const r = await c.query(
      'INSERT INTO boards (id, name, position, created_by) VALUES ($1, $2, $3, $4) RETURNING *',
      [id, name, pos, req.user.id],
    );
    const defaults = ['A fazer', 'Em andamento', 'Concluído'];
    for (let i = 0; i < defaults.length; i++) {
      await c.query('INSERT INTO lists (id, board_id, title, position) VALUES ($1, $2, $3, $4)', [crypto.randomUUID(), id, defaults[i], (i + 1) * STEP]);
    }
    return r.rows[0];
  });
  emit('boards', {}, originOf(req));
  res.status(201).json(mapBoard(board));
}));

app.get('/api/boards/:id', requireAuth, a(async (req, res) => {
  const id = req.params.id;
  const b = await q('SELECT * FROM boards WHERE id = $1', [id]);
  if (!b.rowCount) throw notFound();
  const [lists, cards, assignees, checklist, comments, attachments, timeLogs] = await Promise.all([
    q('SELECT * FROM lists WHERE board_id = $1 ORDER BY position', [id]),
    q('SELECT * FROM cards WHERE board_id = $1 ORDER BY position', [id]),
    q('SELECT a.card_id, a.user_id FROM card_assignees a JOIN cards c ON c.id = a.card_id WHERE c.board_id = $1', [id]),
    q('SELECT i.id, i.card_id, i.text, i.done FROM checklist_items i JOIN cards c ON c.id = i.card_id WHERE c.board_id = $1 ORDER BY i.position, i.created_at', [id]),
    q('SELECT m.id, m.card_id, m.user_id, m.text, m.created_at FROM comments m JOIN cards c ON c.id = m.card_id WHERE c.board_id = $1 ORDER BY m.created_at', [id]),
    q('SELECT f.id, f.card_id, f.user_id, f.filename, f.mime_type, f.size_bytes, f.created_at FROM card_attachments f JOIN cards c ON c.id = f.card_id WHERE c.board_id = $1 ORDER BY f.created_at DESC', [id]),
    q('SELECT t.id, t.card_id, t.user_id, t.hours, t.work_date, t.note, t.created_at FROM card_time_logs t JOIN cards c ON c.id = t.card_id WHERE c.board_id = $1 ORDER BY t.work_date DESC, t.created_at DESC', [id]),
  ]);
  const byId = new Map(cards.rows.map((r) => [r.id, mapCard(r)]));
  for (const r of assignees.rows) byId.get(r.card_id)?.assignees.push(r.user_id);
  for (const r of checklist.rows) byId.get(r.card_id)?.checklist.push({ id: r.id, text: r.text, done: r.done });
  for (const r of comments.rows) byId.get(r.card_id)?.comments.push({ id: r.id, by: r.user_id, at: r.created_at, text: r.text });
  for (const r of attachments.rows) {
    byId.get(r.card_id)?.attachments.push({ id: r.id, by: r.user_id, name: r.filename, mime: r.mime_type, size: r.size_bytes, at: r.created_at });
  }
  for (const r of timeLogs.rows) {
    byId.get(r.card_id)?.timeLogs.push({ id: r.id, by: r.user_id, hours: Number(r.hours), date: r.work_date, note: r.note, at: r.created_at });
  }
  res.json({ board: mapBoard(b.rows[0]), lists: lists.rows.map(mapList), cards: [...byId.values()] });
}));

app.patch('/api/boards/:id', requireAuth, a(async (req, res) => {
  const sets = [];
  const vals = [];
  const add = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
  if (req.body.name !== undefined) add('name', text(req.body.name, 80, 'Nome do quadro'));
  if (req.body.tint !== undefined) {
    if (!TINTS.includes(req.body.tint)) throw bad('Cor inválida.');
    add('tint', req.body.tint);
  }
  if (req.body.labels !== undefined) {
    const l = req.body.labels;
    if (!l || typeof l !== 'object' || Array.isArray(l)) throw bad('Etiquetas inválidas.');
    const clean = {};
    for (const k of LABEL_KEYS) if (l[k] !== undefined) clean[k] = text(l[k], 30, 'Nome da etiqueta', { allowEmpty: true });
    add('labels', JSON.stringify(clean));
  }
  if (req.body.order !== undefined) add('position', num(req.body.order, 'Posição'));
  if (!sets.length) throw bad('Nada para alterar.');
  vals.push(req.params.id);
  const r = await q(`UPDATE boards SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
  if (!r.rowCount) throw notFound();
  emit('boards', {}, originOf(req));
  boardChanged(req, req.params.id);
  res.json(mapBoard(r.rows[0]));
}));

app.delete('/api/boards/:id', requireAuth, a(async (req, res) => {
  const b = await q('SELECT created_by FROM boards WHERE id = $1', [req.params.id]);
  if (!b.rowCount) throw notFound();
  if (!req.user.isAdmin && b.rows[0].created_by !== req.user.id) {
    throw forbidden('Só quem criou o quadro ou um administrador pode excluí-lo.');
  }
  await q('DELETE FROM boards WHERE id = $1', [req.params.id]);
  emit('boards', {}, originOf(req));
  boardChanged(req, req.params.id);
  res.json({ ok: true });
}));

/* ---------- Listas ---------- */
app.post('/api/boards/:id/lists', requireAuth, a(async (req, res) => {
  const title = text(req.body.title, 80, 'Nome da lista');
  const id = optId(req.body.id);
  const exists = await q('SELECT 1 FROM boards WHERE id = $1', [req.params.id]);
  if (!exists.rowCount) throw notFound();
  const pos = req.body.order !== undefined ? num(req.body.order, 'Posição')
    : (await q('SELECT COALESCE(MAX(position), 0) + $2 AS p FROM lists WHERE board_id = $1', [req.params.id, STEP])).rows[0].p;
  const r = await q('INSERT INTO lists (id, board_id, title, position) VALUES ($1, $2, $3, $4) RETURNING *', [id, req.params.id, title, pos]);
  boardChanged(req, req.params.id);
  res.status(201).json(mapList(r.rows[0]));
}));

app.patch('/api/lists/:id', requireAuth, a(async (req, res) => {
  const sets = [];
  const vals = [];
  const add = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
  if (req.body.title !== undefined) add('title', text(req.body.title, 80, 'Nome da lista'));
  if (req.body.order !== undefined) add('position', num(req.body.order, 'Posição'));
  if (!sets.length) throw bad('Nada para alterar.');
  vals.push(req.params.id);
  const r = await q(`UPDATE lists SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
  if (!r.rowCount) throw notFound();
  boardChanged(req, r.rows[0].board_id);
  res.json(mapList(r.rows[0]));
}));

app.delete('/api/lists/:id', requireAuth, a(async (req, res) => {
  const r = await q('DELETE FROM lists WHERE id = $1 RETURNING board_id', [req.params.id]);
  if (!r.rowCount) throw notFound();
  boardChanged(req, r.rows[0].board_id);
  res.json({ ok: true });
}));

/* ---------- Cartões ---------- */
app.post('/api/lists/:id/cards', requireAuth, a(async (req, res) => {
  const title = text(req.body.title, 300, 'Título do cartão');
  const id = optId(req.body.id);
  const l = await q('SELECT board_id, title FROM lists WHERE id = $1', [req.params.id]);
  if (!l.rowCount) throw notFound();
  const boardId = l.rows[0].board_id;
  const pos = req.body.order !== undefined ? num(req.body.order, 'Posição')
    : (await q('SELECT COALESCE(MAX(position), 0) + $2 AS p FROM cards WHERE list_id = $1', [req.params.id, STEP])).rows[0].p;
  const r = await q(
    'INSERT INTO cards (id, board_id, list_id, title, position, created_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
    [id, boardId, req.params.id, title, pos, req.user.id],
  );
  await logActivity(pool, id, req.user.id, 'criou este cartão', `na lista "${l.rows[0].title}"`);
  boardChanged(req, boardId);
  res.status(201).json(mapCard(r.rows[0]));
}));

app.patch('/api/cards/:id', requireAuth, a(async (req, res) => {
  const b = req.body;
  let addedAssignees = [];
  const card = await tx(async (c) => {
    const cur = await c.query('SELECT * FROM cards WHERE id = $1 FOR UPDATE', [req.params.id]);
    if (!cur.rowCount) throw notFound();
    const prev = cur.rows[0];
    const boardId = prev.board_id;
    const sets = [];
    const vals = [];
    const logs = [];
    const add = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
    if (b.title !== undefined) {
      const nt = text(b.title, 300, 'Título do cartão');
      add('title', nt);
      if (nt !== prev.title) logs.push(['renomeou o cartão', `"${nt}"`]);
    }
    if (b.desc !== undefined) add('description', text(b.desc, 20000, 'Descrição', { allowEmpty: true, trim: false }));
    if (b.order !== undefined) add('position', num(b.order, 'Posição'));
    let targetListDone = null;
    if (b.done !== undefined) {
      const nv = bool(b.done, 'Concluído');
      add('done', nv);
      if (nv !== prev.done) logs.push([nv ? 'marcou como concluído' : 'reabriu o cartão', '']);
    }
    if (b.startDate !== undefined) {
      if (b.startDate !== null && (typeof b.startDate !== 'string' || !DATE_RE.test(b.startDate))) throw bad('Data de início inválida.');
      add('start_date', b.startDate);
      if (b.startDate !== prev.start_date) {
        logs.push([b.startDate ? `definiu início para ${fmtDateBR(b.startDate)}` : 'removeu a data de início', '']);
      }
    }
    if (b.due !== undefined) {
      if (b.due !== null && (typeof b.due !== 'string' || !DATE_RE.test(b.due))) throw bad('Data inválida.');
      add('due', b.due);
      if (b.due !== prev.due) {
        logs.push([b.due ? `definiu entrega para ${fmtDateBR(b.due)}` : 'removeu a data de entrega', prev.due ? `antes: ${fmtDateBR(prev.due)}` : '']);
      }
    }
    if (b.estimatedHours !== undefined) {
      if (b.estimatedHours !== null) {
        const eh = num(b.estimatedHours, 'Horas estimadas');
        if (eh < 0 || eh > 10000) throw bad('Horas estimadas inválidas.');
        add('estimated_hours', Math.round(eh * 100) / 100);
        if (Number(prev.estimated_hours) !== eh) logs.push([`definiu estimativa de ${eh}h`, '']);
      } else {
        add('estimated_hours', null);
        if (prev.estimated_hours != null) logs.push(['removeu horas estimadas', '']);
      }
    }
    if (b.labels !== undefined) {
      if (!Array.isArray(b.labels) || b.labels.some((k) => !LABEL_KEYS.includes(k))) throw bad('Etiquetas inválidas.');
      add('labels', [...new Set(b.labels)]);
    }
    if (b.listId !== undefined) {
      if (typeof b.listId !== 'string' || !UUID_RE.test(b.listId)) throw bad('Lista inválida.');
      const l = await c.query('SELECT title FROM lists WHERE id = $1 AND board_id = $2', [b.listId, boardId]);
      if (!l.rowCount) throw bad('A lista de destino não existe mais.');
      add('list_id', b.listId);
      targetListDone = isDoneListTitle(l.rows[0].title);
      if (b.listId !== prev.list_id) {
        const oldL = await c.query('SELECT title FROM lists WHERE id = $1', [prev.list_id]);
        logs.push(['moveu o cartão', `de "${oldL.rows[0]?.title || '?'}" para "${l.rows[0].title}"`]);
      }
    }
    const nextDone = b.done !== undefined ? b.done : prev.done;
    const isNowConcluded = nextDone || targetListDone === true;
    if (b.done !== undefined || targetListDone !== null) {
      if (isNowConcluded && !prev.completed_at) add('completed_at', new Date());
      else if (!isNowConcluded && targetListDone === false && b.done !== true) add('completed_at', null);
      else if (b.done === false && targetListDone !== true) add('completed_at', null);
    }
    if (b.assignees !== undefined) {
      if (!Array.isArray(b.assignees) || b.assignees.length > 50 || b.assignees.some((x) => typeof x !== 'string' || !UUID_RE.test(x))) {
        throw bad('Responsáveis inválidos.');
      }
      const oldAs = (await c.query('SELECT user_id FROM card_assignees WHERE card_id = $1', [req.params.id])).rows.map((x) => x.user_id);
      const ids = [...new Set(b.assignees)];
      await c.query('DELETE FROM card_assignees WHERE card_id = $1', [req.params.id]);
      if (ids.length) {
        await c.query(
          'INSERT INTO card_assignees (card_id, user_id) SELECT $1, u.id FROM users u WHERE u.id = ANY($2::uuid[])',
          [req.params.id, ids],
        );
      }
      const added = ids.filter((x) => !oldAs.includes(x));
      addedAssignees = added.filter((x) => x !== req.user.id);
      const removed = oldAs.filter((x) => !ids.includes(x));
      if (added.length) {
        const nr = await c.query('SELECT name FROM users WHERE id = ANY($1::uuid[])', [added]);
        if (nr.rowCount) logs.push(['atribuiu responsável', nr.rows.map((x) => x.name).join(', ')]);
      }
      if (removed.length) {
        const nr = await c.query('SELECT name FROM users WHERE id = ANY($1::uuid[])', [removed]);
        if (nr.rowCount) logs.push(['removeu responsável', nr.rows.map((x) => x.name).join(', ')]);
      }
    }
    add('updated_at', new Date());
    add('updated_by', req.user.id);
    vals.push(req.params.id);
    const r = await c.query(`UPDATE cards SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING *`, vals);
    for (const [act, det] of logs) await logActivity(c, req.params.id, req.user.id, act, det);
    const as = await c.query('SELECT user_id FROM card_assignees WHERE card_id = $1', [req.params.id]);
    return { ...mapCard(r.rows[0]), assignees: as.rows.map((x) => x.user_id) };
  });
  const boardId = (await q('SELECT board_id FROM cards WHERE id = $1', [req.params.id])).rows[0]?.board_id;
  if (boardId) boardChanged(req, boardId);
  if (addedAssignees.length) notifyAssigneesAuto({ cardId: req.params.id, userIds: addedAssignees, actorName: req.user.name });
  res.json(card);
}));

app.delete('/api/cards/:id', requireAuth, a(async (req, res) => {
  const r = await q('DELETE FROM cards WHERE id = $1 RETURNING board_id', [req.params.id]);
  if (!r.rowCount) throw notFound();
  boardChanged(req, r.rows[0].board_id);
  res.json({ ok: true });
}));

/* ---------- Checklist ---------- */
app.post('/api/cards/:id/checklist', requireAuth, a(async (req, res) => {
  const t = text(req.body.text, 200, 'Item');
  const id = optId(req.body.id);
  const boardId = await boardOf('cards', req.params.id);
  const pos = (await q('SELECT COALESCE(MAX(position), 0) + $2 AS p FROM checklist_items WHERE card_id = $1', [req.params.id, STEP])).rows[0].p;
  const r = await q('INSERT INTO checklist_items (id, card_id, text, position) VALUES ($1, $2, $3, $4) RETURNING id, text, done', [id, req.params.id, t, pos]);
  boardChanged(req, boardId);
  res.status(201).json(r.rows[0]);
}));

app.patch('/api/checklist/:id', requireAuth, a(async (req, res) => {
  const sets = [];
  const vals = [];
  const add = (col, v) => { vals.push(v); sets.push(`${col} = $${vals.length}`); };
  if (req.body.text !== undefined) add('text', text(req.body.text, 200, 'Item'));
  if (req.body.done !== undefined) add('done', bool(req.body.done, 'Concluído'));
  if (!sets.length) throw bad('Nada para alterar.');
  const boardId = await boardOf('checklist', req.params.id);
  vals.push(req.params.id);
  const r = await q(`UPDATE checklist_items SET ${sets.join(', ')} WHERE id = $${vals.length} RETURNING id, text, done`, vals);
  boardChanged(req, boardId);
  res.json(r.rows[0]);
}));

app.delete('/api/checklist/:id', requireAuth, a(async (req, res) => {
  const boardId = await boardOf('checklist', req.params.id);
  await q('DELETE FROM checklist_items WHERE id = $1', [req.params.id]);
  boardChanged(req, boardId);
  res.json({ ok: true });
}));

/* ---------- Comentários ---------- */
app.post('/api/cards/:id/comments', requireAuth, a(async (req, res) => {
  const t = text(req.body.text, 4000, 'Comentário');
  const id = optId(req.body.id);
  const boardId = await boardOf('cards', req.params.id);
  const r = await q('INSERT INTO comments (id, card_id, user_id, text) VALUES ($1, $2, $3, $4) RETURNING *', [id, req.params.id, req.user.id, t]);
  boardChanged(req, boardId);
  notifyCommentAuto({ cardId: req.params.id, actorId: req.user.id, actorName: req.user.name, commentText: t });
  const m = r.rows[0];
  res.status(201).json({ id: m.id, by: m.user_id, at: m.created_at, text: m.text });
}));

app.delete('/api/comments/:id', requireAuth, a(async (req, res) => {
  const r = await q('SELECT user_id FROM comments WHERE id = $1', [req.params.id]);
  if (!r.rowCount) throw notFound();
  if (r.rows[0].user_id !== req.user.id && !req.user.isAdmin) throw forbidden('Você só pode excluir os seus comentários.');
  const boardId = await boardOf('comments', req.params.id);
  await q('DELETE FROM comments WHERE id = $1', [req.params.id]);
  boardChanged(req, boardId);
  res.json({ ok: true });
}));

/* ---------- Histórico de Atividades ---------- */
app.get('/api/cards/:id/activity', requireAuth, a(async (req, res) => {
  const exists = await q('SELECT 1 FROM cards WHERE id = $1', [req.params.id]);
  if (!exists.rowCount) throw notFound();
  const r = await q(
    'SELECT id, user_id, action, detail, created_at FROM card_activities WHERE card_id = $1 ORDER BY created_at DESC LIMIT 80',
    [req.params.id],
  );
  res.json(r.rows.map((x) => ({ id: x.id, by: x.user_id, action: x.action, detail: x.detail, at: x.created_at })));
}));

/* ---------- Anexos ---------- */
app.post('/api/cards/:id/attachments', requireAuth, a(async (req, res) => {
  const boardId = await boardOf('cards', req.params.id);
  const rawName = text(req.body.name, 180, 'Nome do arquivo').replace(/[\\/\r\n"]/g, '_');
  const mime = text(req.body.mime || 'application/octet-stream', 120, 'Tipo do arquivo');
  const b64 = req.body.data;
  if (typeof b64 !== 'string' || !b64) throw bad('Arquivo vazio.');
  const cleanB64 = b64.includes(',') ? b64.split(',').pop() : b64;
  const buf = Buffer.from(cleanB64, 'base64');
  if (!buf.length) throw bad('Arquivo vazio.');
  if (buf.length > 8 * 1024 * 1024) throw new HttpError(413, 'Arquivo muito grande (limite de 8 MB).');
  const id = crypto.randomUUID();
  const r = await q(
    'INSERT INTO card_attachments (id, card_id, user_id, filename, mime_type, size_bytes, data) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id, user_id, filename, mime_type, size_bytes, created_at',
    [id, req.params.id, req.user.id, rawName, mime, buf.length, buf],
  );
  await logActivity(pool, req.params.id, req.user.id, 'anexou arquivo', rawName);
  boardChanged(req, boardId);
  const f = r.rows[0];
  res.status(201).json({ id: f.id, by: f.user_id, name: f.filename, mime: f.mime_type, size: f.size_bytes, at: f.created_at });
}));

app.get('/api/attachments/:id', requireAuth, a(async (req, res) => {
  const r = await q('SELECT filename, mime_type, data FROM card_attachments WHERE id = $1', [req.params.id]);
  if (!r.rowCount) throw notFound();
  const { filename, mime_type: mime, data } = r.rows[0];
  const inline = SAFE_INLINE_MIMES.has(mime) && req.query.download !== '1';
  const safeName = filename.replace(/[^\x20-\x7e]/g, '_').replace(/["\\]/g, '_');
  res.set({
    'Content-Type': inline ? mime : 'application/octet-stream',
    'Content-Disposition': `${inline ? 'inline' : 'attachment'}; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
    'Cache-Control': 'private, max-age=86400',
  });
  res.send(data);
}));

app.delete('/api/attachments/:id', requireAuth, a(async (req, res) => {
  const r = await q('DELETE FROM card_attachments WHERE id = $1 RETURNING card_id, filename', [req.params.id]);
  if (!r.rowCount) throw notFound();
  const boardId = await boardOf('cards', r.rows[0].card_id);
  await logActivity(pool, r.rows[0].card_id, req.user.id, 'removeu anexo', r.rows[0].filename);
  boardChanged(req, boardId);
  res.json({ ok: true });
}));

/* ---------- Controle de Horas ---------- */
app.post('/api/cards/:id/time', requireAuth, a(async (req, res) => {
  const boardId = await boardOf('cards', req.params.id);
  const hours = num(Number(req.body.hours), 'Horas');
  if (hours <= 0 || hours > 1000) throw bad('Informe um valor de horas entre 0,1 e 1000.');
  const rounded = Math.round(hours * 100) / 100;
  const workDate = req.body.date || new Date().toISOString().slice(0, 10);
  if (typeof workDate !== 'string' || !DATE_RE.test(workDate)) throw bad('Data inválida.');
  const note = text(req.body.note || '', 300, 'Descrição', { required: false, allowEmpty: true }) || '';
  const id = crypto.randomUUID();
  const r = await q(
    'INSERT INTO card_time_logs (id, card_id, user_id, hours, work_date, note) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id, user_id, hours, work_date, note, created_at',
    [id, req.params.id, req.user.id, rounded, workDate, note],
  );
  await logActivity(pool, req.params.id, req.user.id, `apontou ${rounded}h`, note || fmtDateBR(workDate));
  boardChanged(req, boardId);
  const t = r.rows[0];
  res.status(201).json({ id: t.id, by: t.user_id, hours: Number(t.hours), date: t.work_date, note: t.note, at: t.created_at });
}));

app.delete('/api/time/:id', requireAuth, a(async (req, res) => {
  const cur = await q('SELECT card_id, user_id, hours FROM card_time_logs WHERE id = $1', [req.params.id]);
  if (!cur.rowCount) throw notFound();
  if (cur.rows[0].user_id !== req.user.id && !req.user.isAdmin) throw forbidden('Você só pode excluir seus próprios apontamentos.');
  const boardId = await boardOf('cards', cur.rows[0].card_id);
  await q('DELETE FROM card_time_logs WHERE id = $1', [req.params.id]);
  await logActivity(pool, cur.rows[0].card_id, req.user.id, `removeu apontamento de ${Number(cur.rows[0].hours)}h`, '');
  boardChanged(req, boardId);
  res.json({ ok: true });
}));

/* ---------- WhatsApp (Evolution API) ---------- */
app.get('/api/whatsapp/status', requireAuth, a(async (req, res) => {
  const [state, settings] = await Promise.all([getWaState(), getWaSettings()]);
  res.json({ configured: waConfigured(), state, instance: EVOLUTION_INSTANCE, settings });
}));

app.post('/api/whatsapp/connect', requireAuth, requireAdmin, a(async (req, res) => {
  if (!waConfigured()) throw new HttpError(503, 'Evolution API não configurada no servidor.');
  const cur = await getWaState();
  if (cur === 'open') return res.json({ state: 'open', qrcode: null });
  if (cur === 'not_created') {
    try {
      const created = await evoFetch('POST', '/instance/create', {
        instanceName: EVOLUTION_INSTANCE,
        qrcode: true,
        integration: 'WHATSAPP-BAILEYS',
      });
      const qr = created?.qrcode?.base64 || created?.base64 || null;
      if (qr) return res.json({ state: 'connecting', qrcode: qr });
    } catch (e) {
      if (e.status !== 403 && e.status !== 409) throw e;
    }
  }
  const conn = await evoFetch('GET', `/instance/connect/${encodeURIComponent(EVOLUTION_INSTANCE)}`);
  const qr = conn?.base64 || conn?.qrcode?.base64 || null;
  const state = conn?.instance?.state || (qr ? 'connecting' : await getWaState());
  res.json({ state, qrcode: qr, pairingCode: conn?.pairingCode || null });
}));

app.post('/api/whatsapp/logout', requireAuth, requireAdmin, a(async (req, res) => {
  if (!waConfigured()) throw new HttpError(503, 'Evolution API não configurada.');
  await evoFetch('DELETE', `/instance/logout/${encodeURIComponent(EVOLUTION_INSTANCE)}`).catch(() => {});
  res.json({ ok: true, state: await getWaState() });
}));

app.patch('/api/whatsapp/settings', requireAuth, requireAdmin, a(async (req, res) => {
  const b = req.body;
  const patch = {};
  if (b.enabled !== undefined) patch.enabled = bool(b.enabled, 'Ativo');
  if (b.notifyAssign !== undefined) patch.notifyAssign = bool(b.notifyAssign, 'Notificar atribuição');
  if (b.notifyComment !== undefined) patch.notifyComment = bool(b.notifyComment, 'Notificar comentários');
  if (b.notifyDueDaily !== undefined) patch.notifyDueDaily = bool(b.notifyDueDaily, 'Resumo diário');
  if (b.dailyHour !== undefined) {
    if (typeof b.dailyHour !== 'string' || !/^\d{2}:\d{2}$/.test(b.dailyHour)) throw bad('Horário inválido (use HH:MM).');
    patch.dailyHour = b.dailyHour;
  }
  res.json(await saveWaSettings(patch));
}));

app.get('/api/whatsapp/messages', requireAuth, a(async (req, res) => {
  const r = req.user.isAdmin
    ? await q('SELECT * FROM whatsapp_messages ORDER BY created_at DESC LIMIT 80')
    : await q('SELECT * FROM whatsapp_messages WHERE sender_id = $1 OR user_id = $1 ORDER BY created_at DESC LIMIT 80', [req.user.id]);
  res.json(r.rows.map((x) => ({
    id: x.id, senderId: x.sender_id, userId: x.user_id, cardId: x.card_id,
    phone: x.phone, recipient: x.recipient, message: x.message,
    kind: x.kind, status: x.status, error: x.error, at: x.created_at,
  })));
}));

app.post('/api/whatsapp/send', requireAuth, a(async (req, res) => {
  if (!waConfigured()) throw new HttpError(503, 'Evolution API não configurada no servidor.');
  if ((await getWaState()) !== 'open') throw new HttpError(409, 'WhatsApp não está conectado. Um administrador precisa escanear o QR Code.');
  const msg = text(req.body.message, 4000, 'Mensagem');
  const cardId = req.body.cardId && UUID_RE.test(String(req.body.cardId)) ? String(req.body.cardId) : null;
  let targets = [];
  if (req.body.allActive === true) {
    const r = await q(`SELECT id, name, phone FROM users WHERE active = true AND phone <> '' ORDER BY name`);
    targets = r.rows;
  } else if (Array.isArray(req.body.userIds) && req.body.userIds.length) {
    const ids = [...new Set(req.body.userIds)].filter((x) => typeof x === 'string' && UUID_RE.test(x));
    if (!ids.length) throw bad('Selecione pelo menos um destinatário.');
    const r = await q(`SELECT id, name, phone FROM users WHERE id = ANY($1::uuid[]) AND phone <> '' ORDER BY name`, [ids]);
    targets = r.rows;
  } else {
    throw bad('Selecione pelo menos um destinatário.');
  }
  if (!targets.length) throw bad('Nenhum dos destinatários selecionados tem WhatsApp cadastrado.');
  const results = [];
  let sent = 0;
  let failed = 0;
  for (let i = 0; i < targets.length; i++) {
    const u = targets[i];
    const item = await sendWhatsApp({
      senderId: req.user.id, userId: u.id, cardId, phone: u.phone, recipient: u.name, message: msg, kind: cardId ? 'card' : 'manual',
    });
    results.push(item);
    if (item.status === 'sent') sent++; else failed++;
    if (i < targets.length - 1) await new Promise((r) => setTimeout(r, 350));
  }
  res.status(201).json({ sent, failed, results });
}));

app.post('/api/whatsapp/daily-now', requireAuth, requireAdmin, a(async (req, res) => {
  res.json(await sendDailyDigest(req.user.id));
}));

// Agendador leve do resumo diário (verifica a cada 60s no horário de Brasília)
let dailyBusy = false;
setInterval(async () => {
  if (dailyBusy || !waConfigured()) return;
  dailyBusy = true;
  try {
    const cfg = await getWaSettings();
    if (!cfg.enabled || !cfg.notifyDueDaily) return;
    const { date, hm } = brNowParts();
    if (cfg.lastDailyDate === date || hm < (cfg.dailyHour || '08:30')) return;
    if ((await getWaState()) !== 'open') return;
    await saveWaSettings({ lastDailyDate: date });
    await sendDailyDigest(null);
  } catch (e) {
    console.error('Erro agendador WhatsApp diário:', e.message);
  } finally {
    dailyBusy = false;
  }
}, 60 * 1000).unref();

/* ---------- Arquivos do site ---------- */
app.use('/api', (req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));
app.use(express.static(path.join(__dirname, 'public'), { index: 'index.html', maxAge: 0 }));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

/* ---------- Erros ---------- */
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'JSON inválido.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ error: 'Conteúdo grande demais.' });
  if (err.code === '23505') return res.status(409).json({ error: 'Esse item já existe.' });
  if (err.code === '23503') return res.status(409).json({ error: 'Item relacionado não existe mais.' });
  if (err.code === '22P02') return res.status(400).json({ error: 'Dados inválidos.' });
  console.error(err);
  res.status(500).json({ error: 'Erro interno no servidor. Tente novamente.' });
});

const server = app.listen(Number(PORT), HOST, () => {
  console.log(`Quadro da Equipe rodando em http://${HOST}:${PORT}`);
});

function shutdown() {
  console.log('Encerrando…');
  for (const c of clients) c.res.end();
  server.close(() => pool.end().then(() => process.exit(0)));
  setTimeout(() => process.exit(0), 5000).unref();
}
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
