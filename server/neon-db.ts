import { Pool } from '@neondatabase/serverless';

let pool: Pool | null = null;

export function getNeonPool(databaseUrl: string): Pool {
  if (!pool) {
    pool = new Pool({ connectionString: databaseUrl });
  }
  return pool;
}

export async function executeQuery(
  pool: Pool,
  query: string,
  params: any[] = []
) {
  const client = await pool.connect();
  try {
    const result = await client.query(query, params);
    return result;
  } finally {
    client.release();
  }
}

export async function queryOne(
  pool: Pool,
  query: string,
  params: any[] = []
) {
  const result = await executeQuery(pool, query, params);
  return result.rows[0] || null;
}

export async function queryAll(
  pool: Pool,
  query: string,
  params: any[] = []
) {
  const result = await executeQuery(pool, query, params);
  return result.rows;
}

export async function runQuery(
  pool: Pool,
  query: string,
  params: any[] = []
) {
  const result = await executeQuery(pool, query, params);
  return {
    success: result.rowCount && result.rowCount > 0,
    rowCount: result.rowCount || 0,
  };
}
