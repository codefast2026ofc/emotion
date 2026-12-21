import fs from "fs";
import path from "path";
import pg from "pg";
import bcrypt from "bcryptjs";

const { Pool } = pg;

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error("DATABASE_URL não definida.");
}

const pool = new Pool({
  connectionString: databaseUrl,
  ssl: { rejectUnauthorized: false },
});

async function main() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS emotion_store (
        id TEXT PRIMARY KEY,
        data JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS emotion_admin_users (
        email TEXT PRIMARY KEY,
        password_hash TEXT NOT NULL,
        must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    const storePath = path.join(process.cwd(), "data", "store.json");
    const storeData = JSON.parse(fs.readFileSync(storePath, "utf8"));

    await client.query(
      `
      INSERT INTO emotion_store (id, data, updated_at)
      VALUES ('main', $1::jsonb, NOW())
      ON CONFLICT (id) DO UPDATE SET data = EXCLUDED.data, updated_at = NOW();
      `,
      [JSON.stringify(storeData)]
    );

    const adminEmail = "grupomacedo2@icloud.com";
    const defaultHash = bcrypt.hashSync("123456", 12);

    await client.query(
      `
      INSERT INTO emotion_admin_users (email, password_hash, must_change_password, updated_at)
      VALUES ($1, $2, TRUE, NOW())
      ON CONFLICT (email) DO UPDATE SET
        password_hash = EXCLUDED.password_hash,
        must_change_password = TRUE,
        updated_at = NOW();
      `,
      [adminEmail, defaultHash]
    );

    const check = await client.query(
      `SELECT jsonb_array_length(data->'products') AS products_count FROM emotion_store WHERE id = 'main'`
    );
    const adminCheck = await client.query(
      `SELECT email, must_change_password FROM emotion_admin_users WHERE email = $1`,
      [adminEmail]
    );

    console.log(
      JSON.stringify({
        ok: true,
        productsMigrated: check.rows[0]?.products_count,
        adminSeeded: adminCheck.rows[0],
      })
    );
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
