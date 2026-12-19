"use client";

import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2, TriangleAlert } from "lucide-react";
import { login } from "./actions";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { BackgroundSettings } from "@/components/background/background-settings";

const LINE =
  "w-full border-0 border-b border-[var(--border-strong)] bg-transparent pb-2.5 text-base outline-none transition-colors placeholder:text-[var(--muted-soft)] focus:border-[var(--foreground)] focus-visible:outline-none";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="inline-flex h-14 w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[var(--fill-strong)] text-base font-semibold text-[var(--on-foreground)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending && <Loader2 className="size-4 animate-spin" />}
      {pending ? "Masuk..." : "Masuk"}
    </button>
  );
}

export default function LoginPage() {
  const [error, action] = useActionState(login, null);
  const [show, setShow] = useState(false);

  return (
    <main className="relative flex min-h-screen items-center justify-center p-4 lg:p-8">
      <div className="absolute right-4 top-4 z-20 flex items-center gap-1">
        <BackgroundSettings />
        <ThemeToggle />
      </div>
      <div className="card flex w-full max-w-xl justify-center rounded-[2rem] px-6 py-14 sm:px-12">
        <div className="w-full max-w-md">
          <div className="flex items-center justify-center gap-2.5">
            <Logo className="size-9" />
            <span className="text-lg font-bold tracking-tight">DashDec</span>
          </div>

          <header className="mt-8 text-center">
            <h1 className="text-4xl font-bold tracking-tight">Selamat Datang!</h1>
            <p className="mt-3 text-sm text-[var(--muted)]">Masukkan akun kamu untuk melanjutkan</p>
          </header>

          <form action={action} className="mt-9 space-y-6">
            <div>
              <label htmlFor="username" className="mb-2 block text-sm text-[var(--muted)]">Username</label>
              <input id="username" name="username" autoComplete="username" placeholder="Username kamu" required className={LINE} />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm text-[var(--muted)]">Password</label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Masukkan password"
                  required
                  className={`${LINE} pr-8`}
                />
                <button
                  type="button"
                  onClick={() => setShow((v) => !v)}
                  aria-label={show ? "Sembunyikan password" : "Lihat password"}
                  className="absolute right-0 top-0.5 cursor-pointer text-[var(--muted-soft)] transition-colors hover:text-[var(--foreground)]"
                >
                  {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-start gap-2 rounded-xl border border-[var(--danger)]/25 px-3 py-2.5">
                <TriangleAlert className="mt-0.5 size-4 shrink-0 text-[var(--danger)]" />
                <p className="text-sm text-[var(--danger)]">{error}</p>
              </div>
            )}

            <Submit />
          </form>
        </div>
      </div>
    </main>
  );
}
