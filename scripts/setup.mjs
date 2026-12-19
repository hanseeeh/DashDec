import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL);

await sql`
  CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('superadmin', 'admin')),
    can_create BOOLEAN NOT NULL DEFAULT FALSE,
    can_delete BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar TEXT`;
await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_type TEXT`;
await sql`ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_v INTEGER NOT NULL DEFAULT 0`;

await sql`
  CREATE TABLE IF NOT EXISTS accounts (
    id SERIAL PRIMARY KEY,
    nama_akun TEXT NOT NULL,
    password TEXT NOT NULL DEFAULT '',
    is_create BOOLEAN NOT NULL DEFAULT FALSE,
    is_otw BOOLEAN NOT NULL DEFAULT FALSE,
    is_ready BOOLEAN NOT NULL DEFAULT FALSE,
    is_masukin BOOLEAN NOT NULL DEFAULT FALSE,
    tipe TEXT NOT NULL DEFAULT '',
    fruits TEXT[] NOT NULL DEFAULT '{}',
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

const [{ has_old }] = await sql`
  SELECT EXISTS (
    SELECT 1 FROM information_schema.columns WHERE table_name = 'accounts' AND column_name = 'fruit'
  ) AS has_old`;
if (has_old) {
  await sql`ALTER TABLE accounts ALTER COLUMN fruit DROP DEFAULT`;
  await sql`
    ALTER TABLE accounts ALTER COLUMN fruit TYPE TEXT[] USING (
      CASE WHEN btrim(fruit) = '' THEN '{}'::text[] ELSE regexp_split_to_array(btrim(fruit), '\\s*,\\s*') END
    )`;
  await sql`ALTER TABLE accounts ALTER COLUMN fruit SET DEFAULT '{}'`;
  await sql`ALTER TABLE accounts RENAME COLUMN fruit TO fruits`;
  console.log('Kolom "fruit" dimigrasi jadi "fruits" (daftar).');
}

await sql`
  CREATE TABLE IF NOT EXISTS fruit_stock (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;
await sql`CREATE UNIQUE INDEX IF NOT EXISTS fruit_stock_name_lower ON fruit_stock (lower(name))`;
await sql`CREATE INDEX IF NOT EXISTS accounts_fruits_gin ON accounts USING GIN (fruits)`;
await sql`
  CREATE OR REPLACE VIEW fruit_usage AS
  SELECT f.id, f.name, f.stock, COUNT(a.id)::int AS used, (f.stock - COUNT(a.id))::int AS sisa
  FROM fruit_stock f
  LEFT JOIN accounts a ON a.fruits @> ARRAY[f.name]
  GROUP BY f.id`;

await sql`
  INSERT INTO fruit_stock (name, stock)
  SELECT f, COUNT(*)::int FROM accounts, unnest(fruits) AS f
  GROUP BY f
  ON CONFLICT (lower(name)) DO NOTHING`;

const { SEED_NAME, SEED_USERNAME, SEED_PASSWORD } = process.env;
if (SEED_USERNAME && SEED_PASSWORD) {
  const hash = await bcrypt.hash(SEED_PASSWORD, 10);
  await sql`
    INSERT INTO users (name, username, password_hash, role, can_create, can_delete)
    VALUES (${SEED_NAME || "Super Admin"}, ${SEED_USERNAME}, ${hash}, 'superadmin', TRUE, TRUE)
    ON CONFLICT (username) DO NOTHING`;
  console.log(`SuperAdmin "${SEED_USERNAME}" siap.`);
}

console.log("Setup database selesai.");
