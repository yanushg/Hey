import { ReactNode } from "react";

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={[
        "rounded-3xl border border-white/20 bg-white/10 backdrop-blur-xl shadow-[0_20px_60px_-25px_rgba(0,0,0,0.45)]",
        className,
      ].join(" ")}
    >
      {children}
    </div>
  );
}

export function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  type = "button",
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary" | "ghost";
  className?: string;
  type?: "button" | "submit";
}) {
  const base =
    "rounded-2xl px-5 py-3 text-sm font-medium transition active:scale-[0.99] focus:outline-none focus:ring-2 focus:ring-white/40";
  const styles =
    variant === "primary"
      ? "bg-gradient-to-r from-sky-500 to-emerald-400 text-white hover:opacity-95"
      : variant === "secondary"
      ? "bg-white/15 text-white hover:bg-white/20"
      : "bg-transparent text-white/80 hover:text-white";

  return (
    <button type={type} onClick={onClick} className={[base, styles, className].join(" ")}>
      {children}
    </button>
  );
}

export function Input({
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  type?: string;
}) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      type={type}
      className="w-full rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-sm text-white placeholder:text-white/50 outline-none focus:ring-2 focus:ring-white/30"
    />
  );
}
