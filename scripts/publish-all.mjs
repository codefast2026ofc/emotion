import fs from "fs";
import path from "path";
import pg from "pg";

const { Pool } = pg;
const file = path.join(process.cwd(), "data", "store.json");
const db = JSON.parse(fs.readFileSync(file, "utf8"));
const now = new Date().toISOString();

let withPrice = 0;
let sobConsulta = 0;

db.products.forEach((p, idx) => {
  if (
    typeof p.supplierReferencePriceCents === "number" &&
    p.supplierReferencePriceCents > 0
  ) {
    p.priceCents = p.supplierReferencePriceCents;
    p.availability = "AVAILABLE";
    p.reviewStatus = "APPROVED";
    p.dataValidated = true;
    p.published = true;
    p.featured = idx < 6;
    withPrice++;
  } else {
    p.priceCents = null;
    p.availability = "PENDING_VALIDATION";
    p.reviewStatus = "APPROVED";
    p.dataValidated = false;
    p.published = true;
    p.featured = false;
    sobConsulta++;
  }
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
console.log(JSON.stringify({ total: db.products.length, withPrice, sobConsulta }));
