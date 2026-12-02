import pg from 'pg';

// Datas (tipo DATE) chegam como texto "AAAA-MM-DD", sem conversão de fuso horário
pg.types.setTypeParser(1082, (v) => v);

if (!process.env.DATABASE_URL) {
  console.error('Defina DATABASE_URL no arquivo .env');
  process.exit(1);
}

export const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, max: 10 });

pool.on('error', (err) => console.error('Erro inesperado no pool do Postgres:', err.message));

export const q = (text, params) => pool.query(text, params);

export async function tx(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
