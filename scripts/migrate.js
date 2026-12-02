import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool } from '../db.js';

const dir = path.dirname(fileURLToPath(import.meta.url));
const sql = await readFile(path.join(dir, '..', 'db', 'schema.sql'), 'utf8');

try {
  await pool.query(sql);
  console.log('Banco pronto: tabelas criadas ou já existentes.');
} catch (err) {
  console.error('Falha ao criar as tabelas:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
