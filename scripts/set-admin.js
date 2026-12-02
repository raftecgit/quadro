// Uso: npm run user:admin -- pessoa@empresa.com [sim|nao]
import { pool } from '../db.js';

const [email, flag = 'sim'] = process.argv.slice(2);
if (!email) {
  console.error('Uso: npm run user:admin -- email@exemplo.com [sim|nao]');
  process.exit(1);
}
const value = !['nao', 'não', 'false', '0'].includes(flag.toLowerCase());

try {
  const r = await pool.query('UPDATE users SET is_admin = $1 WHERE email = $2 RETURNING name', [value, email.trim().toLowerCase()]);
  if (!r.rowCount) {
    console.error('Nenhum usuário com esse e-mail.');
    process.exitCode = 1;
  } else {
    console.log(`${r.rows[0].name} ${value ? 'agora é administrador(a)' : 'deixou de ser administrador(a)'}.`);
  }
} finally {
  await pool.end();
}
