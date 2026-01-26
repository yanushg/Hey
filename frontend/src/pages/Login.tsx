import { useState } from "react";
import { useNavigate } from "react-router-dom";
import loginBg from "../assets/login-bg.png";
import { auth } from "../mock/auth";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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
            >
              ×
            </button>

            <h1 className="hey-logo text-center text-3xl font-extrabold text-sky-800/60">
              Welcome to Hey <span className="align-middle">👋</span>
            </h1>
            <p className="mt-2 text-center text-sm text-slate-500">
              Sign in to get started.
            </p>

            <div className="mt-7 grid gap-4">
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <input
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-sky-200"
                placeholder="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <button
                className="hey-gradient mt-2 w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-md hover:opacity-95"
                onClick={() => {
                  auth.login();
                  nav("/", { replace: true });
                }}
              >
                Continue
              </button>

              <button className="text-center text-sm font-medium text-sky-700 hover:underline">
                Forgot password?
              </button>

              <div className="mt-2 border-t border-slate-200 pt-4 text-center text-md text-slate-600">
                No endless texting — be visible, meet in real life.
              </div>
            </div>
          </div>

          <div className="mt-8 text-center text-xs text-white/60">
            Hey • presence-based dating
          </div>
        </div>
      </div>
    </div>
  );
}
