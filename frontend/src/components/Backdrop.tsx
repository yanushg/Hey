import { ReactNode } from "react";

export default function Backdrop({
  children,
  imageUrl,
}: {
  children: ReactNode;
  imageUrl?: string;
}) {
  return (
    <div className="relative overflow-hidden rounded-3xl ring-1 ring-white/10">
      {/* Image (optional) */}
      {imageUrl && (
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${imageUrl})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "saturate(1.05) contrast(1.02)",
          }}
        />
      )}

      {/* Gradient overlay (this is the mock “feel”) */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/75 via-slate-900/50 to-emerald-950/40" />

      {/* Soft color blobs */}
      <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-sky-500/25 blur-3xl" />
      <div className="absolute -right-24 -bottom-24 h-72 w-72 rounded-full bg-emerald-400/25 blur-3xl" />

      {/* Content */}
      <div className="relative">{children}</div>
    </div>
  );
}
