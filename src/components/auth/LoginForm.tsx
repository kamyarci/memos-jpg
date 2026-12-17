"use client";

import { useActionState } from "react";

import { login } from "@/actions/auth.actions";
import type { LoginState } from "@/types/auth";

const initialState: LoginState = {
  error: "",
};

export function LoginForm() {
  const [state, formAction, isPending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="font-mono text-xs">
          email
        </label>

        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          className="border border-ink/25 bg-transparent px-4 py-3 outline-none focus:border-ink"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="password" className="font-mono text-xs">
          password
        </label>

        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="border border-ink/25 bg-transparent px-4 py-3 outline-none focus:border-ink"
        />
      </div>

      {state.error && (
        <p role="alert" className="font-mono text-xs text-red-700">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="cursor-pointer bg-ink px-4 py-3 font-mono text-sm text-paper hover:bg-ink/85 disabled:cursor-wait disabled:opacity-50"
      >
        {isPending ? "signing in..." : "sign in ›"}
      </button>
    </form>
  );
}
