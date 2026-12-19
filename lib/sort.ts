export type SortDir = "asc" | "desc";
export type SortState = { key: string; dir: SortDir; custom: boolean };

export function resolveSort(map: Record<string, string>, sort: string | undefined, dir: string | undefined, def: string, defDir: SortDir = "asc") {
  const custom = !!sort && Object.hasOwn(map, sort);
  const key = custom ? sort! : def;
  const d: SortDir = custom ? (dir === "desc" ? "desc" : "asc") : defDir;
  return { state: { key, dir: d, custom } as SortState, order: `${map[key]} ${d.toUpperCase()} NULLS LAST` };
}

export function buildHref(path: string, params: Record<string, string | undefined>) {
  const qs = new URLSearchParams(Object.entries(params).filter((e): e is [string, string] => !!e[1]));
  const s = qs.toString();
  return s ? `${path}?${s}` : path;
}
