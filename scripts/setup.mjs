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
    fruit TEXT NOT NULL DEFAULT '',
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`;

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
