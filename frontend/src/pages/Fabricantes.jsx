import { useEffect, useState } from "react";
import axios from "axios";

export default function Fabricantes() {
  // ---- estados ----
  const [lista, setLista] = useState([]);

  const [busca, setBusca] = useState("");

  const [nome, setNome] = useState("");

  const [idParaDeletar, setIdParaDeletar] = useState("");

  const [idParaPut, setIdParaPut] = useState("");
  const [nomeParaPut, setNomeParaPut] = useState("");

  // ---- buscar todos ----
  // por_pagina=100 para não vir só 25 (o padrão da API)
  const buscarTodos = async () => {
    const resposta = await axios.get("/api/fabricantes?por_pagina=100");
    setLista(resposta.data.itens);
  };

  useEffect(() => {
    buscarTodos();
  }, []);

  // ---- buscar por ID ou por nome ----
  const buscar = async (evento) => {
    evento.preventDefault();
    const termo = busca.trim();

    // campo vazio: volta para a lista completa
    if (termo === "") {
      buscarTodos();
      return;
    }

    try {
      // só números => busca por ID
      if (/^\d+$/.test(termo)) {
        const resposta = await axios.get("/api/fabricantes/" + termo);
        setLista([resposta.data.item]);
      } else {
        // com letras => busca por nome
        const resposta = await axios.get(
          "/api/fabricantes?busca=" +
            encodeURIComponent(termo) +
            "&por_pagina=100",
        );
        setLista(resposta.data.itens);
      }
    } catch (erro) {
      alert(erro.response?.data?.erro || "Nada encontrado.");
      setLista([]);
    }
  };

  // ---- limpar busca ----
  const limparBusca = () => {
    setBusca("");
    buscarTodos();
  };

  // ---- cadastrar ----
  const cadastrar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/fabricantes", { nome });
      alert("Fabricante cadastrado!");
      setNome("");
      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- deletar ----
  const deletar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.delete("/api/fabricantes/" + idParaDeletar);
      alert("Fabricante deletado!");
      setIdParaDeletar("");
      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao deletar.");
    }
  };

  // ---- atualizar ----
  const atualizar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.put("/api/fabricantes/" + idParaPut, { nome: nomeParaPut });
      alert("Fabricante atualizado!");
      setIdParaPut("");
      setNomeParaPut("");
      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao atualizar.");
    }
  };

  return (
    <>
      <section className="titulo-pagina">
        <span className="etiqueta">CADASTRO</span>
        <h1>Fabricantes</h1>
        <p>Fornecedores dos modelos de equipamento.</p>
      </section>

      <div className="grade">
        {/* ---------- buscar ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Buscar</h2>
          </div>

          <form className="formulario" onSubmit={buscar}>
            <div className="campo">
              <label htmlFor="busca">ID ou nome</label>
              <input
                id="busca"
                type="text"
                placeholder="Ex.: 2 ou cisco"
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
              />
            </div>

            <div className="acoes">
              <button type="submit" className="botao">
                Buscar
              </button>
              <button
                type="button"
                className="botao-secundario"
                onClick={limparBusca}
              >
                Limpar
              </button>
            </div>
          </form>

          <p>
            Resultados: <strong>{lista.length}</strong>
          </p>
        </div>

        {/* ---------- cadastrar ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Cadastrar</h2>
          </div>

          <form className="formulario" onSubmit={cadastrar}>
            <div className="campo">
              <label htmlFor="nome">Nome *</label>
              <input
                id="nome"
                type="text"
                placeholder="Digite o nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar
            </button>
          </form>
        </div>

        {/* ---------- deletar ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Deletar</h2>
          </div>

          <form className="formulario" onSubmit={deletar}>
            <div className="campo">
              <label htmlFor="idParaDeletar">ID</label>
              <input
                id="idParaDeletar"
                type="number"
                placeholder="Digite o ID que será deletado"
                value={idParaDeletar}
                onChange={(e) => setIdParaDeletar(e.target.value)}
              />
            </div>

            <button type="submit" className="botao-perigo">
              Deletar
            </button>
          </form>
        </div>

        {/* ---------- atualizar ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atualizar</h2>
          </div>

          <form className="formulario" onSubmit={atualizar}>
            <div className="campo">
              <label htmlFor="idParaPut">ID</label>
              <input
                id="idParaPut"
                type="number"
                placeholder="Digite o ID"
                value={idParaPut}
                onChange={(e) => setIdParaPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="nomeParaPut">Novo nome</label>
              <input
                id="nomeParaPut"
                type="text"
                placeholder="Digite o nome novo"
                value={nomeParaPut}
                onChange={(e) => setNomeParaPut(e.target.value)}
              />
            </div>

            <button type="submit" className="botao-principal">
              Atualizar
            </button>
          </form>
        </div>
      </div>

      {/* ---------- lista ---------- */}
      <div className="cartao">
        <div className="cabecalho-cartao">
          <h2>Fabricantes cadastrados</h2>
          <span className="etiqueta">{lista.length}</span>
        </div>

        {lista.length === 0 ? (
          <p className="lista-vazia">Nenhum fabricante encontrado.</p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
