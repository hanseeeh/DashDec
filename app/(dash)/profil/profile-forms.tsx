"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { Camera, Eye, EyeOff, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { SubmitButton } from "@/components/submit-button";
import { cn } from "@/lib/utils";
import { changePassword, removeAvatar, updateAvatar, updateProfile, type FormState } from "./actions";

function Message({ state }: { state: FormState }) {
  if (!state) return null;
  return <p className={cn("text-sm", state.ok ? "text-[var(--success)]" : "text-[var(--danger)]")}>{state.msg}</p>;
}

async function toSmallDataUrl(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const side = Math.min(bmp.width, bmp.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, (bmp.width - side) / 2, (bmp.height - side) / 2, side, side, 0, 0, 256, 256);
  bmp.close();
  const webp = canvas.toDataURL("image/webp", 0.85);
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL("image/jpeg", 0.85);
}

export function AvatarForm({ name, src }: { name: string; src: string | null }) {
  const [preview, setPreview] = useState(src);
  const [state, setState] = useState<FormState>(null);
  const [pending, start] = useTransition();
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => setPreview(src), [src]);

  const onFile = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setState({ ok: false, msg: "File harus berupa gambar." });
    if (file.size > 10 * 1024 * 1024) return setState({ ok: false, msg: "Maksimal 10 MB." });
    try {
      const url = await toSmallDataUrl(file);
      setPreview(url);
      start(async () => setState(await updateAvatar(url)));
    } catch {
      setState({ ok: false, msg: "Gambar tidak bisa dibaca." });
    }
    if (input.current) input.current.value = "";
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pending}
        aria-label="Ganti foto profil"
        className="group relative cursor-pointer rounded-full disabled:cursor-wait"
      >
        <Avatar name={name} src={preview} className={cn("size-28 text-2xl ring-4 ring-[var(--glass-border)]", pending && "opacity-60")} />
        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white opacity-0 transition-opacity group-hover:opacity-100">
          <Camera className="size-6" />
        </span>
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      <div className="flex gap-2">
        <button type="button" onClick={() => input.current?.click()} disabled={pending} className="btn-outline btn-sm">
          <Camera className="size-3.5" /> {pending ? "Menyimpan..." : preview ? "Ganti foto" : "Upload foto"}
        </button>
        {preview && (
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const r = await removeAvatar();
                setState(r);
                if (r?.ok) setPreview(null);
              })
            }
            className="btn-outline btn-sm text-[var(--danger)]"
          >
            <Trash2 className="size-3.5" /> Hapus
          </button>
        )}
      </div>
      <p className="text-xs text-[var(--muted)]">JPG/PNG/WebP, otomatis dipotong persegi & dikecilkan.</p>
      <Message state={state} />
    </div>
  );
}

export function InfoForm({ name, username, role }: { name: string; username: string; role: string }) {
  const [state, action] = useActionState(updateProfile, null);
  return (
    <form action={action} className="flex flex-col gap-4">
      <div className="grid gap-4">
        <div>
          <label className="label">Nama</label>
          <input name="name" className="input" defaultValue={name} maxLength={80} required />
        </div>
        <div>
          <label className="label">Username</label>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-[var(--muted-soft)]">@</span>
            <input name="username" className="input pl-7" defaultValue={username} maxLength={32} required autoComplete="username" />
          </div>
          <p className="mt-1 text-xs text-[var(--muted-soft)]">Dipakai untuk login. Huruf kecil, angka, titik, underscore.</p>
        </div>
        <div>
          <label className="label">Role</label>
          <input className="input cursor-not-allowed opacity-60" value={role} disabled readOnly />
        </div>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <Message state={state} />
        <SubmitButton className="btn-primary ml-auto">Simpan Profil</SubmitButton>
      </div>
    </form>
  );
}

function PasswordInput({
  name,
  label,
  autoComplete,
  onChange,
}: {
  name: string;
  label: string;
  autoComplete: string;
  onChange?: (v: string) => void;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        <input
          name={name}
          type={show ? "text" : "password"}
          className="input pr-10"
          required
          autoComplete={autoComplete}
          onChange={onChange && ((e) => onChange(e.target.value))}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? "Sembunyikan password" : "Lihat password"}
          className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-[var(--muted)] hover:text-[var(--foreground)]"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
    </div>
  );
}

const LEVELS = [
  { label: "Terlalu pendek", color: "var(--danger)" },
  { label: "Lemah", color: "var(--danger)" },
  { label: "Cukup", color: "var(--warning)" },
  { label: "Kuat", color: "var(--success)" },
  { label: "Sangat kuat", color: "var(--success)" },
];

function strength(pw: string) {
  if (pw.length < 6) return 0;
  let s = 1;
  if (pw.length >= 10) s++;
  if (/[a-z]/.test(pw) && /[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}

export function PasswordForm() {
  const [state, action] = useActionState(changePassword, null);
  const [pw, setPw] = useState("");
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    form.current?.reset();
    setPw("");
  }, [state]);
  const lvl = strength(pw);

  return (
    <form ref={form} action={action} className="flex flex-col gap-4">
      <PasswordInput name="current" label="Password lama" autoComplete="current-password" />
      <div className="grid gap-4">
        <div>
          <PasswordInput name="next" label="Password baru" autoComplete="new-password" onChange={setPw} />
          <div className="mt-2 flex items-center gap-2">
            <div className="grid flex-1 grid-cols-4 gap-1">
              {[1, 2, 3, 4].map((i) => (
                <span
                  key={i}
                  className="h-1 rounded-full bg-[var(--surface-hover)] transition-colors"
                  style={pw && i <= Math.max(lvl, 1) ? { background: LEVELS[lvl].color } : undefined}
                />
              ))}
            </div>
            <span className="w-24 text-right text-[11px] text-[var(--muted)]">{pw ? LEVELS[lvl].label : "Kekuatan"}</span>
          </div>
        </div>
        <PasswordInput name="confirm" label="Ulangi password baru" autoComplete="new-password" />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] pt-4">
        <Message state={state} />
        <SubmitButton className="btn-primary ml-auto">Ganti Password</SubmitButton>
      </div>
    </form>
  );
}
