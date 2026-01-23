import { Navigate, useLocation } from "react-router-dom";
import { auth } from "../mock/auth";

export default function RequireAuth({ children }: { children: React.ReactNode }) {
  const loc = useLocation();

  if (!auth.isLoggedIn()) {
    return <Navigate to="/login" replace state={{ from: loc.pathname }} />;
  }

  return <>{children}</>;
}
