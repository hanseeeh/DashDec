import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { sql } from "./db";

export type Role = "superadmin" | "admin";

export type User = {
  id: number;
  name: string;
  username: string;
  role: Role;
  can_create: boolean;
  can_delete: boolean;
  avatar_v: number | null;
};

const COOKIE = "session";
const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET);

export async function createSession(userId: number) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export async function getUser(): Promise<User | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    const rows = await sql`
      SELECT id, name, username, role, can_create, can_delete,
        CASE WHEN avatar IS NULL THEN NULL ELSE avatar_v END AS avatar_v
      FROM users WHERE id = ${Number(payload.uid)}`;
    return (rows[0] as User) ?? null;
  } catch {
    return null;
  }
}

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireSuperAdmin() {
  const user = await requireUser();
  if (user.role !== "superadmin") redirect("/dashboard");
  return user;
}

export const can = {
  create: (u: User) => u.role === "superadmin" || u.can_create,
  update: (u: User) => u.role === "superadmin",
  toggleStatus: (_u: User) => true,
  delete: (u: User) => u.role === "superadmin" || u.can_delete,
};
