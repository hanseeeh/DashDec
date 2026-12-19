import { sql } from "@/lib/db";
import { getUser } from "@/lib/auth";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getUser())) return new Response("Unauthorized", { status: 401 });
  const id = Number((await params).id);
  if (!Number.isInteger(id)) return new Response("Not found", { status: 404 });

  const [row] = await sql`SELECT avatar, avatar_type FROM users WHERE id = ${id} AND avatar IS NOT NULL`;
  if (!row) return new Response("Not found", { status: 404 });

  return new Response(Buffer.from(row.avatar as string, "base64"), {
    headers: {
      "Content-Type": row.avatar_type as string,
      "Cache-Control": "private, max-age=31536000, immutable",
    },
  });
}
