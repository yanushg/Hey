import { useState } from "react";
import { useNavigate } from "react-router-dom";
import loginBg from "../assets/login-bg.png";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export default function ForgotPassword() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [info, setInfo] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSend() {
    setErr(null);
    setInfo(null);

    const e = email.trim();
    if (!e) {
      setErr("Please enter your email.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: e }),
      });

      // Always show generic success (even if email doesn't exist)
      if (!res.ok) {
        // still show generic to prevent enumeration
      }

      setInfo("If an account exists for that email, you’ll receive a reset link shortly.");
    } catch {
      setInfo("If an account exists for that email, you’ll receive a reset link shortly.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundImage: `url(${loginBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="min-h-screen w-full bg-black/20 backdrop-blur-md">
        <div className="grid min-h-screen place-items-center px-6 py-12">
          <div className="relative w-full max-w-xl rounded-3xl bg-white/95 px-10 py-9 hey-soft-shadow">
            <button
              className="absolute right-6 top-6 rounded-full px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100"
              aria-label="Close"
              type="button"
              onClick={() => nav("/login")}
            >
              ×
            </button>

            <h1 className="hey-logo text-center text-3xl font-extrabold text-sky-800/60">
              Reset password
            </h1>
            <p className="mt-2 text-center text-sm text-slate-500">
              Enter your email to receive a reset link.
            </p>

            {err && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {err}
              </div>
            )}

            {info && (
              <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-sm text-sky-700">
                {info}
              </div>
            )}

            <div className="mt-7 grid gap-4">
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
              />

              <button
                className={[
                  "hey-gradient mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95",
                  submitting ? "opacity-70 cursor-not-allowed" : "",
                ].join(" ")}
                type="button"
                onClick={onSend}
                disabled={submitting}
              >
                {submitting ? "Sending…" : "Send reset link"}
              </button>

              <button
                className="text-center text-sm font-semibold text-sky-700 hover:underline"
                type="button"
                onClick={() => nav("/login")}
              >
                Back to login
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-white/60">Hey • presence-based dating</div>
        </div>
      </div>
    </div>
  );
}
