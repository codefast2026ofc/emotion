import fs from "fs";
import path from "path";

const file = path.join(process.cwd(), "data", "store.json");
const db = JSON.parse(fs.readFileSync(file, "utf8"));
const now = new Date().toISOString();

let calculated = 0;
let missingRef = 0;
const summary = [];

for (const p of db.products) {
  p.supplierDiscountPercent = 40;
  if (
    typeof p.supplierReferencePriceCents === "number" &&
    p.supplierReferencePriceCents > 0
  ) {
    p.costCents = Math.round(p.supplierReferencePriceCents * 0.6);
    p.costSource = "SUPPLIER_DISCOUNT_ESTIMATE";
    calculated++;
  } else {
    p.costCents = null;
    p.costSource = null;
    missingRef++;
  }
  p.updatedAt = now;
  summary.push({
    sku: p.sku,
    name: p.name,
    refCents: p.supplierReferencePriceCents,
    costCents: p.costCents,
    priceCents: p.priceCents,
    published: p.published,
  });
}

fs.writeFileSync(file, JSON.stringify(db, null, 2), "utf8");
console.log(
  JSON.stringify(
    { total: db.products.length, calculated, missingRef, summary },
    null,
    2
  )
);
