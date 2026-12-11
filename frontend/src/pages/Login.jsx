import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";

import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { usuario, carregando, entrar } = useAuth();
  const navegar = useNavigate();

  const [nome, setNome] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  if (!carregando && usuario) {
    return <Navigate to="/" replace />;
  }

  async function aoEnviar(evento) {
    evento.preventDefault();
    setErro("");

    try {
      await entrar(nome.trim(), senha);
      navegar("/", { replace: true });
    } catch (falha) {
      setErro(falha.message);
    }
  }

  return (
    <div className="pagina-login tela-login">
      <main className="login-wrapper">
        <section className="login-painel">
          <div className="login-topo">
            <span className="marca-simbolo">N</span>
            <div>
              <h1>NetLab</h1>
              <p>Gerenciamento de infraestrutura de redes</p>
            </div>
          </div>

          {erro && <div className="mensagem erro">{erro}</div>}

          <form className="formulario" onSubmit={aoEnviar}>
            <div className="campo">
              <label htmlFor="usuario">Usuário</label>
              <input
                id="usuario"
                type="text"
                value={nome}
                onChange={(evento) => setNome(evento.target.value)}
                autoComplete="username"
                autoFocus
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                autoComplete="current-password"
                required
              />
            </div>

            <button type="submit" className="botao-principal">
              Entrar
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
