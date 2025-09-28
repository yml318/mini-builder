"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function CreateForm() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState(""); // 👈 new state
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSignUp = async (e: React.FormEvent) => {
    e.preventDefault(); // prevent form refresh
    setBusy(true);
    setError(null);

    // 1. Create auth user
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
    });

    if (signUpError) {
      setError(signUpError.message);
      setBusy(false);
      return;
    }

    // 2. Tell user to confirm their email before login
    alert("Check your inbox to confirm your account, then sign in.");
    router.push(`/auth/login?username=${encodeURIComponent(username)}`);
  };

  return (
    <form onSubmit={onSignUp} className="space-y-3">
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

      <label className="block">
        <span className="text-sm">Username</span>
        <input
          type="text"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="mt-1 w-full rounded-lg border p-2"
          placeholder="johndoe"
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-lg border bg-black text-white p-2 disabled:opacity-60"
      >
        {busy ? "Creating…" : "Create"}
      </button>

      <button
        type="button"
        onClick={() => router.push("/auth/login")}
        disabled={busy}
        className="w-full rounded-lg border p-2"
      >
        Log in
      </button>
    </form>
  );
}
