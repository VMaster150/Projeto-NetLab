import { createContext, useContext, useEffect, useState } from "react";

import { sessao } from "../api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    sessao
      .atual()
      .then((dados) => setUsuario(dados.usuario))
      .catch(() => setUsuario(null))
      .finally(() => setCarregando(false));
  }, []);

  async function entrar(nome, senha) {
    const dados = await sessao.entrar(nome, senha);
    setUsuario(dados.usuario);
  }

  async function sair() {
    await sessao.sair().catch(() => {});
    setUsuario(null);
  }

  return (
    <AuthContext.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
