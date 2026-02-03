import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import loginBg from "../assets/login-bg.png";
import { login as apiLogin, setToken } from "../api/auth";

export default function Login() {
  const nav = useNavigate();
  const location = useLocation() as { state?: { email?: string; banner?: string } };

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [banner, setBanner] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (location.state?.email) setEmail(location.state.email);
    if (location.state?.banner) setBanner(location.state.banner);
  }, [location.state]);

  async function onContinue() {
    setError(null);

    const e = email.trim();
    if (!e) {
      setError("Please enter your email.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiLogin(e, password);
      setToken(res.access_token);

      // go to your post-login landing (change if you want)
      nav("/home", { replace: true });
    } catch (err: any) {
      setError(String(err?.message ?? "Login failed. Please try again."));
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
      {/* blur + dim like mock */}
      <div className="min-h-screen w-full bg-black/20 backdrop-blur-md">
        <div className="grid min-h-screen place-items-center px-6 py-12">
          <div className="relative w-full max-w-xl rounded-3xl bg-white/95 px-10 py-9 hey-soft-shadow">
            {/* close X */}
            <button
              className="absolute right-6 top-6 rounded-full px-2 py-1 text-xl leading-none text-slate-400 hover:bg-slate-100"
              aria-label="Close"
              type="button"
              onClick={() => nav("/", { replace: true })}
            >
              ×
            </button>

            <h1 className="hey-logo text-center text-3xl font-extrabold text-sky-800/60">
              Welcome to Hey <span className="align-middle">👋</span>
            </h1>
            <p className="mt-2 text-center text-sm text-slate-500">Sign in to get started.</p>

            {banner && (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {banner}
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}

            <div className="mt-7 grid gap-4">
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="Email"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                autoComplete="email"
              />

              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="Password"
                type="password"
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
                autoComplete="current-password"
              />

              <button
                className={[
                  "hey-gradient mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95",
                  submitting ? "opacity-70 cursor-not-allowed" : "",
                ].join(" ")}
                type="button"
                onClick={onContinue}
                disabled={submitting}
              >
                {submitting ? "Signing in…" : "Continue"}
              </button>

              <div className="flex items-center justify-between">
                <button
                  className="text-sm font-medium text-sky-700 hover:underline"
                  type="button"
                  onClick={() => nav("/forgot-password")}
                >
                  Forgot password?
                </button>

                <button
                  className="text-sm font-semibold text-sky-700 hover:underline"
                  type="button"
                  onClick={() => nav("/signup")}
                >
                  Create an account
                </button>
              </div>

              <div className="mt-2 border-t border-slate-200 pt-4 text-center text-md text-slate-600">
                No endless texting — be visible, meet in real life.
              </div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-white/60">Hey • presence-based dating</div>
        </div>
      </div>
    </div>
  );
}
