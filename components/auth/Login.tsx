"use client";

import { useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setBusy(false);
    if (error) {
      setError(error.message);
      return;
    }

    // if redirected from signup then create a new profile with the username
    const username = searchParams.get("username");
    if (username) {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      // create a new profile
      if (user) {
        // if failed, then show the error
        const { error } = await supabase.from("profiles").upsert(
          {
            id: user.id,
            username,
          },
          { onConflict: "id" }
        );

        if (error) {
          setError(error.message);
          return;
        }
      }
    }

    setBusy(false);
    router.replace("/dashboard");
    router.refresh();
  };

  return (
    <form onSubmit={onSignIn} className="space-y-3">
      <label className="block">
        <span className="text-sm">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded-lg border p-2"
          placeholder="you@example.com"
        />
      </label>

      <label className="block">
        <span className="text-sm">Password</span>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="mt-1 w-full rounded-lg border p-2"
          placeholder="••••••••"
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg border bg-black text-white p-2 disabled:opacity-60"
      >
        {busy ? "Signing in…" : "Sign in"}
      </button>

      <button
        type="button"
        onClick={() => router.push("/auth/create")}
        disabled={busy}
        className="w-full rounded-lg border p-2"
      >
        Create account
      </button>
    </form>
  );
}
