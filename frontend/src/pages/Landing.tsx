import { Link, useNavigate } from "react-router-dom";
import homeBg from "../assets/home-bg.png";
import { auth } from "../mock/auth";

export default function Landing() {
  const nav = useNavigate();

  return (
    <div
      className="min-h-screen w-full"
      style={{
        backgroundImage: `url(${homeBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* overlay wash like mock (green/blue at bottom) */}
      <div className="min-h-screen w-full hey-home-wash">
        <div className="mx-auto max-w-6xl px-8 py-8 text-white">
          {/* Top bar */}
          <div className="flex items-center justify-between">
            <div className="hey-logo text-4xl">
              Hey<span className="ml-1 align-middle">👋</span>
            </div>

            <div className="flex items-center gap-8 text-sm font-medium text-white/85">

                {/*
                <Link to="/" className="hover:text-white">
                Home
                </Link>
                <Link to="/preferences" className="hover:text-white">
                Preferences
                </Link>
                <Link to="/venue" className="hover:text-white">
                Venues
                </Link>
                */}


              <button
                className="rounded-full border border-white/35 bg-white/10 px-5 py-2 text-sm hover:bg-white/15"
                onClick={() => {
                  auth.logout();
                  nav("/login", { replace: true });
                }}
              >
                Sign Out
              </button>
            </div>
          </div>

          {/* Hero content */}
          <div className="mt-24 text-center">
            <h1 className="text-5xl font-extrabold tracking-tight drop-shadow-sm">
              Say hey to real connections.
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base text-white/85">
              Be present, be yourself, meet people who truly align with your values.
            </p>

            <div className="mt-8 flex justify-center gap-6">
              <Link
                to="/preferences"
                className="rounded-2xl bg-emerald-500/60 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 hover:bg-emerald-600"
              >
                Set my preferences
              </Link>

              <Link
                to="/venue"
                className="rounded-2xl bg-blue-600/60 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700"
              >
                Find a venue nearby
              </Link>
            </div>
          </div>

          {/* Bottom feature cards */}
          <div className="mt-20 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-emerald-200/85 p-6 text-slate-800 hey-soft-shadow backdrop-blur-sm">
              <div className="text-sm font-extrabold">🛡️ Privacy-focused</div>
              <p className="mt-2 text-sm text-slate-700">
                Your visibility is always under your control.
              </p>
            </div>

            <div className="rounded-2xl bg-teal-200/85 p-6 text-slate-800 hey-soft-shadow backdrop-blur-sm">
              <div className="text-sm font-extrabold">💚 Values-first</div>
              <p className="mt-2 text-sm text-slate-700">
                Compatibility based on what really matters.
              </p>
            </div>

            <div className="rounded-2xl bg-sky-200/85 p-6 text-slate-800 hey-soft-shadow backdrop-blur-sm">
              <div className="text-sm font-extrabold">⏱️ In-the-moment</div>
              <p className="mt-2 text-sm text-slate-700">
                Meet people who are “here” now.
              </p>
            </div>
          </div>

          <div className="h-10" />
        </div>
      </div>
    </div>
  );
}
