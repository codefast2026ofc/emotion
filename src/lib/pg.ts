import { Pool } from "pg";

const globalForPg = globalThis as unknown as { emotionPgPool?: Pool };

export function getPgPool(): Pool | null {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;

  if (!globalForPg.emotionPgPool) {
    globalForPg.emotionPgPool = new Pool({
      connectionString: url,
      ssl: { rejectUnauthorized: false },
      max: 5,
    });
  }
  return globalForPg.emotionPgPool;
}
