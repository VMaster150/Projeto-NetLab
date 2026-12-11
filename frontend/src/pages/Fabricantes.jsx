import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Fabricantes() {
  const navegar = useNavigate();

  // ---- estados ----
  const [lista, setLista] = useState([]);

  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(1);
  const [total, setTotal] = useState(0);

  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");

  const [nome, setNome] = useState("");

  const [idParaDeletar, setIdParaDeletar] = useState("");

  const [idParaPut, setIdParaPut] = useState("");
  const [nomeParaPut, setNomeParaPut] = useState("");

  // ---- carregar uma página ----
  const carregar = async (paginaAtual, termo) => {
    let url = "/api/fabricantes?pagina=" + paginaAtual;

    if (termo !== "") {
      url += "&busca=" + encodeURIComponent(termo);
    }

    const resposta = await axios.get(url);
    setLista(resposta.data.itens);
    setPaginas(Math.max(resposta.data.paginacao.paginas, 1));
    setTotal(resposta.data.paginacao.total);
    setPagina(paginaAtual);
  };

  useEffect(() => {
    carregar(1, "");
  }, []);

  // ---- buscar por ID ou por nome ----
  const buscar = async (evento) => {
    evento.preventDefault();
    const termo = busca.trim();

    // campo vazio: volta para a lista completa
    if (termo === "") {
      limparBusca();
      return;
    }

    try {
      // só números => busca por ID
      if (/^\d+$/.test(termo)) {
        const resposta = await axios.get("/api/fabricantes/" + termo);
        setLista([resposta.data.item]);
        setPaginas(1);
        setTotal(1);
        setPagina(1);
        setBuscaAplicada("");
      } else {
        // com letras => busca por nome
        setBuscaAplicada(termo);
        await carregar(1, termo);
      }
    } catch (erro) {
      alert(erro.response?.data?.erro || "Nada encontrado.");
      setLista([]);
      setPaginas(1);
      setTotal(0);
      setPagina(1);
    }
  };

  // ---- limpar busca ----
  const limparBusca = () => {
    setBusca("");
    setBuscaAplicada("");
    carregar(1, "");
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
            Resultados: <strong>{total}</strong>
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
          <span className="etiqueta">{total}</span>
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
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir os detalhes"
                    onClick={() => navegar("/fabricantes/" + item.id)}
                  >
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="acoes paginacao">
          <button
            type="button"
            className="botao-secundario"
            onClick={() => carregar(pagina - 1, buscaAplicada)}
            disabled={pagina <= 1}
          >
            Anterior
          </button>

          <span className="etiqueta">
            Página {pagina} de {paginas}
          </span>

          <button
            type="button"
            className="botao-secundario"
            onClick={() => carregar(pagina + 1, buscaAplicada)}
            disabled={pagina >= paginas}
          >
            Próxima
          </button>
        </div>
      </div>
    </>
  );
}
