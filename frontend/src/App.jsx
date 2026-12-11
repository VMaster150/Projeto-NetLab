import { Navigate, Route, Routes } from "react-router-dom";

import Layout from "./components/Layout";
import RotaProtegida from "./components/RotaProtegida";
import Dashboard from "./pages/Dashboard";
import EquipamentoDetalhe from "./pages/EquipamentoDetalhe";
import Equipamentos from "./pages/Equipamentos";
import Fabricantes from "./pages/Fabricantes";
import Login from "./pages/Login";
import Modelos from "./pages/Modelos";
import RegiaoDetalhe from "./pages/RegiaoDetalhe";
import Regioes from "./pages/Regioes";
import Usuarios from "./pages/Usuarios";

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route element={<RotaProtegida />}>
        <Route element={<Layout />}>
          <Route index element={<Dashboard />} />
          <Route path="regioes" element={<Regioes />} />
          <Route path="regioes/:id" element={<RegiaoDetalhe />} />
          <Route path="equipamentos" element={<Equipamentos />} />
          <Route
            path="equipamentos/:id"
            element={<EquipamentoDetalhe />}
          />
          <Route path="fabricantes" element={<Fabricantes />} />
          <Route path="modelos" element={<Modelos />} />

          <Route element={<RotaProtegida somenteAdmin />}>
            <Route path="usuarios" element={<Usuarios />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
