import "server-only";
import { sql } from "./db";

export type FruitOption = { name: string; stock: number; used: number };
export type StockSummary = { jenis: number; stok: number; dipakai: number; habis: number };

export async function getFruitOptions() {
  return (await sql`SELECT name, stock, used FROM fruit_usage ORDER BY lower(name)`) as FruitOption[];
}

export async function getStockSummary() {
  const [row] = await sql`
    SELECT COUNT(*)::int AS jenis,
      COALESCE(SUM(stock), 0)::int AS stok,
      COALESCE(SUM(used), 0)::int AS dipakai,
      COUNT(*) FILTER (WHERE sisa <= 0)::int AS habis
    FROM fruit_usage`;
  return row as StockSummary;
}
