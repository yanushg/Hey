import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";

export default function Shell({ children }: { children: ReactNode }) {
  const loc = useLocation();
  const nav = [
    { to: "/", label: "Home" },
    { to: "/preferences", label: "Preferences" },
    { to: "/venue", label: "Venue" },
  ];

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-900">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            Hey <span className="text-neutral-400">👋</span>
          </Link>

          <nav className="flex gap-2">
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                className={[
                  "rounded-full px-3 py-1 text-sm",
                  loc.pathname === n.to
                    ? "bg-neutral-900 text-white"
                    : "text-neutral-700 hover:bg-neutral-100",
                ].join(" ")}
              >
                {n.label}
              </Link>
            ))}
            <Link
              to="/login"
              className="rounded-full bg-neutral-100 px-3 py-1 text-sm hover:bg-neutral-200"
            >
              Login
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">{children}</main>

      <footer className="mx-auto max-w-5xl px-4 py-10 text-sm text-neutral-500">
        <div className="border-t pt-6">Hey — web-first MVP</div>
      </footer>
    </div>
  );
}
