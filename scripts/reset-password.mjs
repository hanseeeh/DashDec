import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";

const sql = neon(process.env.DATABASE_URL);
const username = (process.argv[2] || process.env.SEED_USERNAME || "").trim().toLowerCase();
const password = process.env.SEED_PASSWORD || "";

if (!username) throw new Error("Username kosong. Isi SEED_USERNAME atau kirim sebagai argumen.");
if (password.length < 6) throw new Error("SEED_PASSWORD minimal 6 karakter.");

const hash = await bcrypt.hash(password, 10);
const rows = await sql`UPDATE users SET password_hash = ${hash} WHERE username = ${username} RETURNING username`;

console.log(rows.length ? `Password "${username}" sudah disamakan dengan SEED_PASSWORD.` : `User "${username}" tidak ditemukan.`);
