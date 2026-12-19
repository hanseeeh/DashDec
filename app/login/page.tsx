"use client";

import { useActionState } from "react";
import { login } from "./actions";
import { SubmitButton } from "@/components/submit-button";

export default function LoginPage() {
  const [error, action] = useActionState(login, null);

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <div className="card w-full max-w-sm p-8">
        <h1 className="text-xl font-semibold">DashDec</h1>
        <p className="mb-6 text-sm text-neutral-500">Masuk untuk melanjutkan</p>

        <form action={action} className="space-y-4">
          <div>
            <label className="label" htmlFor="username">Username</label>
            <input id="username" name="username" className="input" autoComplete="username" required />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" className="input" autoComplete="current-password" required />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <SubmitButton className="btn-primary w-full">Masuk</SubmitButton>
        </form>
      </div>
    </main>
  );
}
