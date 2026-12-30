
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function Register() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 p-5 text-white">
      <form onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-slate-700 bg-slate-900 p-8">

        <h1 className="text-3xl font-bold text-cyan-400">Fresh AI</h1>
        <h2 className="mt-4 text-2xl font-bold">Create your account</h2>
        <p className="mt-2 text-slate-400">
          Start your career journey today.
        </p>

        {["name", "email", "password"].map((field) => (
          <input
            key={field}
            required
            type={field === "password" ? "password" : field === "email" ? "email" : "text"}
            placeholder={field[0].toUpperCase() + field.slice(1)}
            value={form[field]}
            minLength={field === "password" ? 8 : undefined}
            onChange={(e) => setForm({
              ...form,
              [field]: e.target.value,
            })}
            className="mt-5 w-full rounded-lg border border-slate-700 bg-slate-800 p-3 outline-none focus:border-cyan-400"
          />
        ))}

        {error && <p className="mt-3 text-red-400">{error}</p>}

        <button disabled={loading}
          className="mt-6 w-full rounded-lg bg-cyan-500 p-3 font-bold text-slate-950 disabled:opacity-50">
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="mt-5 text-center text-slate-400">
          Already registered? <a href="/login" className="text-cyan-400">Login</a>
        </p>
      </form>
    </main>
  );
}
