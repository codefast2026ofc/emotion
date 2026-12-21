import fs from "fs";
import path from "path";
import pg from "pg";

const { Pool } = pg;
const file = path.join(process.cwd(), "data", "store.json");
const db = JSON.parse(fs.readFileSync(file, "utf8"));
const now = new Date().toISOString();

const minCents = 8735;
const maxCents = 9976;
const count = db.products.length;

db.products.forEach((p, idx) => {
  const step = count > 1 ? idx / (count - 1) : 0;
  const price = Math.round(minCents + step * (maxCents - minCents));
  p.priceCents = price;
  p.availability = "AVAILABLE";
  p.published = true;
  p.dataValidated = true;
  p.updatedAt = now;
});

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
console.log(
  JSON.stringify({
    updatedCount: db.products.length,
    minPriceCents: Math.min(...db.products.map((p) => p.priceCents)),
    maxPriceCents: Math.max(...db.products.map((p) => p.priceCents)),
  })
);
