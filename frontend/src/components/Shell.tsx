import { ReactNode } from "react";

export default function Shell({ children }: { children: ReactNode }) {
  return <main className="min-h-screen">{children}</main>;
}
