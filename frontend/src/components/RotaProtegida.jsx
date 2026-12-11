import { Navigate, Outlet } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

export default function RotaProtegida({ somenteAdmin = false }) {
  const { usuario, carregando } = useAuth();

  if (carregando) {
    return <p className="carregando">Carregando…</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (somenteAdmin && usuario.papel !== "admin") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}
