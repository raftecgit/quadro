// Uso: npm run user:password -- pessoa@empresa.com "nova senha"
import bcrypt from 'bcryptjs';
import { pool } from '../db.js';

const [email, password] = process.argv.slice(2);
if (!email || !password) {
  console.error('Uso: npm run user:password -- email@exemplo.com "nova senha"');
  process.exit(1);
}
if (password.length < 8) {
  console.error('A senha precisa ter pelo menos 8 caracteres.');
  process.exit(1);
}

try {
  const hash = await bcrypt.hash(password, 12);
  const r = await pool.query('UPDATE users SET password_hash = $1 WHERE email = $2 RETURNING name', [hash, email.trim().toLowerCase()]);
  if (!r.rowCount) {
    console.error('Nenhum usuário com esse e-mail.');
    process.exitCode = 1;
  } else {
    await pool.query(`DELETE FROM "session" WHERE sess->>'userId' = (SELECT id::text FROM users WHERE email = $1)`, [email.trim().toLowerCase()]);
    console.log(`Senha de ${r.rows[0].name} alterada. As sessões abertas dessa pessoa foram encerradas.`);
  }
} finally {
  await pool.end();
}
