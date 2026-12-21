import fs from "fs";
import path from "path";
import pg from "pg";

const { Pool } = pg;
const file = path.join(process.cwd(), "data", "store.json");
const db = JSON.parse(fs.readFileSync(file, "utf8"));
const now = new Date().toISOString();

for (const p of db.products) {
  p.availability = "AVAILABLE";
  p.published = true;
  p.updatedAt = now;
}

fs.writeFileSync(file, JSON.stringify(db, null, 2), "utf8");

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

await pool.query(
  `INSERT INTO emotion_store (id, data, updated_at)
   VALUES ('main', $1::jsonb, NOW())
   ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW()`,
  [JSON.stringify(db)]
);

await pool.end();
console.log("ALL_AVAILABLE_COUNT:", db.products.length);
