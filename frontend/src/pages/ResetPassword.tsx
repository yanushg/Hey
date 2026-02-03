import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import loginBg from "../assets/login-bg.png";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000";

export default function ResetPassword() {
  const nav = useNavigate();
  const [params] = useSearchParams();

  const email = useMemo(() => params.get("email") ?? "", [params]);
  const token = useMemo(() => params.get("token") ?? "", [params]);

  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onReset() {
    setErr(null);
    setInfo(null);

    if (!email || !token) {
      setErr("Invalid reset link. Please request a new one.");
      return;
    }
    if (pw.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }
    if (pw !== pw2) {
      setErr("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, token, new_password: pw }),
      });

      if (!res.ok) {
        // try to extract detail
        const text = await res.text().catch(() => "");
        setErr(text.includes("detail") ? text : "Invalid or expired reset link.");
        return;
      }

      setInfo("Password updated. Please sign in.");
      // send to login with banner + email prefill
      nav("/login", {
        replace: true,
        state: { email, banner: "Password updated. Please sign in." },
      });
    } catch {
      setErr("Could not reset password. Please try again.");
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
              Choose a new password
            </h1>
            <p className="mt-2 text-center text-sm text-slate-500">
              Setting a new password for <span className="font-medium">{email || "your account"}</span>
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
                placeholder="New password"
                type="password"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                autoComplete="new-password"
              />
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="Repeat new password"
                type="password"
                value={pw2}
                onChange={(e) => setPw2(e.target.value)}
                autoComplete="new-password"
              />

              <button
                className={[
                  "hey-gradient mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95",
                  submitting ? "opacity-70 cursor-not-allowed" : "",
                ].join(" ")}
                type="button"
                onClick={onReset}
                disabled={submitting}
              >
                {submitting ? "Updating…" : "Update password"}
              </button>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-white/60">Hey • presence-based dating</div>
        </div>
      </div>
    </div>
  );
}
