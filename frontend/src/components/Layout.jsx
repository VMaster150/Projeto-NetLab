import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

export default function Layout() {
  const { usuario, sair } = useAuth();
  const navegar = useNavigate();

  async function aoSair() {
    await sair();
    navegar("/login", { replace: true });
  }

  return (
    <>
      <header className="cabecalho">
        <Link className="marca" to="/">
          <span className="marca-simbolo">N</span>
          <span>NetLab</span>
        </Link>

        <nav className="navegacao">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? "ativo" : undefined)}
          >
            Início
          </NavLink>
          <NavLink
            to="/regioes"
            className={({ isActive }) => (isActive ? "ativo" : undefined)}
          >
            Regiões
          </NavLink>
          <NavLink
            to="/equipamentos"
            className={({ isActive }) => (isActive ? "ativo" : undefined)}
          >
            Equipamentos
          </NavLink>
          <NavLink
            to="/fabricantes"
            className={({ isActive }) => (isActive ? "ativo" : undefined)}
          >
            Fabricantes
          </NavLink>
          <NavLink
            to="/modelos"
            className={({ isActive }) => (isActive ? "ativo" : undefined)}
          >
            Modelos
          </NavLink>
          {usuario?.papel === "admin" && (
            <NavLink
              to="/usuarios"
              className={({ isActive }) => (isActive ? "ativo" : undefined)}
            >
              Usuários
            </NavLink>
          )}

          <span className="usuario-atual">{usuario?.nome}</span>
          <button type="button" className="sair" onClick={aoSair}>
            Sair
          </button>
        </nav>
      </header>

      <main className="conteudo">
        <Outlet />
      </main>
    </>
  );
}
