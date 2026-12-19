import Link from "next/link";
import { CalendarDays, Check, Clock, Database, KeyRound, ListChecks, LogIn, ShieldCheck, Sparkles, UserRound, X } from "lucide-react";
import { sql } from "@/lib/db";
import { can, requireUser } from "@/lib/auth";
import { angka } from "@/lib/format";
import { avatarUrl, cn, roleLabel } from "@/lib/utils";
import { PageHeader } from "@/components/ui/page-header";
import { Panel, PanelEmpty } from "@/components/ui/panel";
import { StatTile } from "@/components/ui/stat-tile";
import { BarList } from "@/components/ui/bar-list";
import { AvatarForm, InfoForm, PasswordForm } from "./profile-forms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Profil" };

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 text-sm">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="truncate font-medium">{value}</span>
    </div>
  );
}

const TIPS = [
  "Pakai minimal 10 karakter, campur huruf besar, angka, dan simbol.",
  "Jangan pakai password yang sama dengan akun lain.",
  "Jangan bagikan password ke siapa pun, termasuk sesama admin.",
  "Klik Keluar kalau login dari perangkat orang lain.",
];

export default async function ProfilPage() {
  const user = await requireUser();
  const [[info], recent] = await Promise.all([
    sql`
      SELECT to_char(u.created_at, 'DD Mon YYYY') AS sejak,
        (CURRENT_DATE - u.created_at::date)::int AS hari,
        COUNT(a.id)::int AS dibuat,
        COUNT(a.id) FILTER (WHERE a.created_at >= date_trunc('month', NOW()))::int AS bulan_ini,
        COUNT(a.id) FILTER (WHERE a.is_create)::int AS create_n,
        COUNT(a.id) FILTER (WHERE a.is_otw)::int AS otw_n,
        COUNT(a.id) FILTER (WHERE a.is_ready)::int AS ready_n,
        COUNT(a.id) FILTER (WHERE a.is_masukin)::int AS masukin_n
      FROM users u LEFT JOIN accounts a ON a.created_by = u.id
      WHERE u.id = ${user.id}
      GROUP BY u.id`,
    sql`
      SELECT id, nama_akun, tipe, cardinality(fruits)::int AS jml_fruit, to_char(created_at, 'DD Mon') AS tgl,
        (is_create::int + is_otw::int + is_ready::int + is_masukin::int) AS progres
      FROM accounts WHERE created_by = ${user.id}
      ORDER BY created_at DESC, id DESC LIMIT 12`,
  ]);

  const akses = (v: boolean) => (user.role === "superadmin" ? "Penuh" : v ? "Diizinkan" : "Tidak");
  const checklist = [
    { label: "Foto profil", done: !!user.avatar_v },
    { label: "Nama tampil", done: !!user.name },
    { label: "Username", done: !!user.username },
    { label: "Akses tambah/hapus", done: can.create(user) || can.delete(user) },
  ];
  const lengkap = checklist.filter((c) => c.done).length;
  const statuses = [
    { label: "Create", n: info.create_n },
    { label: "Otw", n: info.otw_n },
    { label: "Ready", n: info.ready_n },
    { label: "Sudah Masukin", n: info.masukin_n },
  ];

  return (
    <div className="flex flex-col xl:h-[calc(100dvh-7.5rem)] xl:min-h-[46rem]">
      <PageHeader title="Profil" description="Atur foto, nama, username, dan password akun kamu." />

      <div className="grid flex-1 gap-3 lg:grid-cols-3 xl:min-h-0 xl:grid-cols-4 xl:grid-rows-[auto_auto_minmax(0,1fr)]">
        <section className="card flex flex-col p-6 xl:row-span-3">
          <AvatarForm name={user.name} src={avatarUrl(user.id, user.avatar_v)} />
          <div className="mt-4 text-center">
            <p className="text-lg font-semibold">{user.name}</p>
            <p className="text-sm text-[var(--muted)]">@{user.username}</p>
          </div>

          <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium">Kelengkapan profil</span>
              <span className="tabular-nums text-[var(--muted)]">{Math.round((lengkap / checklist.length) * 100)}%</span>
            </div>
            <div className="mb-3 h-1.5 overflow-hidden rounded-full bg-[var(--surface-hover)]">
              <div className="h-full rounded-full bg-[var(--fill-strong)]" style={{ width: `${(lengkap / checklist.length) * 100}%` }} />
            </div>
            <ul className="space-y-1.5">
              {checklist.map((c) => (
                <li key={c.label} className="flex items-center gap-2 text-xs">
                  <span
                    className={cn(
                      "flex size-4 items-center justify-center rounded-full",
                      c.done ? "bg-[var(--success)]/15 text-[var(--success)]" : "bg-[var(--surface-hover)] text-[var(--muted-soft)]"
                    )}
                  >
                    {c.done ? <Check className="size-2.5" strokeWidth={3} /> : <X className="size-2.5" strokeWidth={3} />}
                  </span>
                  <span className={c.done ? "" : "text-[var(--muted)]"}>{c.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-auto divide-y divide-[var(--border)] pt-4">
            <Row label="Role" value={roleLabel(user.role)} />
            <Row label="Akses tambah" value={akses(can.create(user))} />
            <Row label="Akses hapus" value={akses(can.delete(user))} />
            <Row label="Bergabung" value={info.sejak} />
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted-soft)]">
            <ShieldCheck className="size-3.5 shrink-0" /> Role dan akses hanya bisa diubah SuperAdmin.
          </p>
        </section>

        <div className="grid grid-cols-2 gap-3 lg:col-span-2 xl:col-span-3 xl:grid-cols-4">
          <StatTile label="Akun Dibuat" value={angka(info.dibuat)} icon={Database} hint="Total oleh kamu" />
          <StatTile label="Bulan Ini" value={angka(info.bulan_ini)} icon={Sparkles} hint="Akun baru bulan ini" />
          <StatTile
            label="Sudah Masukin"
            value={angka(info.masukin_n)}
            icon={LogIn}
            progress={info.dibuat ? info.masukin_n / info.dibuat : 0}
          />
          <StatTile label="Bergabung" value={`${angka(info.hari)} hari`} icon={CalendarDays} hint={info.sejak} />
        </div>

        <Panel title="Informasi Akun" description="Nama tampil dan username untuk login" icon={UserRound}>
          <InfoForm name={user.name} username={user.username} role={roleLabel(user.role)} />
        </Panel>
        <Panel title="Ganti Password" description="Masukkan password lama untuk konfirmasi" icon={KeyRound}>
          <PasswordForm />
        </Panel>
        <Panel title="Tips Keamanan" description="Biar akun tetap aman" icon={ShieldCheck}>
          <ul className="space-y-3">
            {TIPS.map((t, i) => (
              <li key={t} className="flex gap-3 text-sm">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-xs font-semibold tabular-nums">
                  {i + 1}
                </span>
                <span className="text-[var(--muted)]">{t}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-center gap-1.5 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted-soft)]">
            <Clock className="size-3.5" /> Sesi login berlaku 7 hari.
          </p>
        </Panel>

        <Panel title="Akun Terbaru Kamu" description="Akun yang kamu tambahkan" icon={Database} className="xl:col-span-2">
          {recent.length === 0 ? (
            <PanelEmpty>
              Belum ada akun yang kamu buat.{" "}
              {can.create(user) && (
                <Link href="/akun?new=1" className="ml-1 font-medium text-[var(--foreground)] underline">
                  Tambah sekarang
                </Link>
              )}
            </PanelEmpty>
          ) : (
            <ul className="divide-y divide-[var(--border)]">
              {recent.map((r) => (
                <li key={r.id} className="flex items-center gap-3 py-2.5 text-sm first:pt-0">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{r.nama_akun}</p>
                    <p className="truncate text-xs text-[var(--muted)]">
                      {[r.tipe, r.jml_fruit ? `${r.jml_fruit} fruit` : ""].filter(Boolean).join(" · ") || "-"}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-0.5" title={`${r.progres}/4 status`}>
                    {[1, 2, 3, 4].map((i) => (
                      <span key={i} className={cn("h-1.5 w-4 rounded-full", i <= r.progres ? "bg-[var(--fill-strong)]" : "bg-[var(--surface-hover)]")} />
                    ))}
                  </div>
                  <span className="w-14 shrink-0 text-right text-xs tabular-nums text-[var(--muted-soft)]">{r.tgl}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Status Akun Kamu" description="Dari akun yang kamu buat" icon={ListChecks}>
          <BarList rows={statuses} total={info.dibuat} dense />
        </Panel>
      </div>
    </div>
  );
}
