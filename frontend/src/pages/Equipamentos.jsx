import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Equipamentos() {
  const navegar = useNavigate();

  // ---- estados ----
  const [lista, setLista] = useState([]);

  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(1);
  const [total, setTotal] = useState(0);

  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");

  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState("");
  const [regiaoId, setRegiaoId] = useState("");
  const [fabricanteId, setFabricanteId] = useState("");
  const [modeloId, setModeloId] = useState("");

  const [idParaDeletar, setIdParaDeletar] = useState("");

  const [idParaPut, setIdParaPut] = useState("");
  const [nomePut, setNomePut] = useState("");
  const [tipoPut, setTipoPut] = useState("");
  const [regiaoIdPut, setRegiaoIdPut] = useState("");

  // ---- carregar uma página ----
  const carregar = async (paginaAtual, termo) => {
    let url = "/api/equipamentos?pagina=" + paginaAtual;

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

    if (termo === "") {
      limparBusca();
      return;
    }

    try {
      // só números => busca por ID
      if (/^\d+$/.test(termo)) {
        const resposta = await axios.get("/api/equipamentos/" + termo);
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

    const dados = {
      nome: nome,
      tipo: tipo,
      regiao_id: regiaoId,
      fabricante_id: fabricanteId,
      modelo_id: modeloId,
    };

    try {
      await axios.post("/api/equipamentos", dados);
      alert("Equipamento cadastrado!");

      setNome("");
      setTipo("");
      setRegiaoId("");
      setFabricanteId("");
      setModeloId("");

      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- deletar ----
  const deletar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.delete("/api/equipamentos/" + idParaDeletar);
      alert("Equipamento deletado!");
      setIdParaDeletar("");
      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao deletar.");
    }
  };

  // ---- atualizar (só nome, tipo e região) ----
  const atualizar = async (evento) => {
    evento.preventDefault();

    const dados = {
      nome: nomePut,
      tipo: tipoPut,
      regiao_id: regiaoIdPut,
    };

    try {
      await axios.put("/api/equipamentos/" + idParaPut, dados);
      alert("Equipamento atualizado!");

      setIdParaPut("");
      setNomePut("");
      setTipoPut("");
      setRegiaoIdPut("");

      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao atualizar.");
    }
  };

  return (
    <>
      <section className="titulo-pagina">
        <span className="etiqueta">CADASTRO</span>
        <h1>Equipamentos</h1>
        <p>Dispositivos da infraestrutura, vinculados a uma região e a um modelo.</p>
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
                placeholder="Ex.: 3 ou switch"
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
                placeholder="Ex.: Switch do rack 2"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="tipo">Tipo *</label>
              <input
                id="tipo"
                type="text"
                placeholder="Ex.: switch, roteador"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="regiaoId">ID da região *</label>
              <input
                id="regiaoId"
                type="number"
                placeholder="Ex.: 7"
                value={regiaoId}
                onChange={(e) => setRegiaoId(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="fabricanteId">ID do fabricante</label>
              <input
                id="fabricanteId"
                type="number"
                placeholder="Opcional (Ex.: 64)"
                value={fabricanteId}
                onChange={(e) => setFabricanteId(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="modeloId">ID do modelo</label>
              <input
                id="modeloId"
                type="number"
                placeholder="Opcional (Ex.: 10)"
                value={modeloId}
                onChange={(e) => setModeloId(e.target.value)}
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
              <label htmlFor="idParaPut">ID do equipamento *</label>
              <input
                id="idParaPut"
                type="number"
                placeholder="Digite o ID"
                value={idParaPut}
                onChange={(e) => setIdParaPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="nomePut">Novo nome *</label>
              <input
                id="nomePut"
                type="text"
                placeholder="Digite o nome"
                value={nomePut}
                onChange={(e) => setNomePut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="tipoPut">Novo tipo *</label>
              <input
                id="tipoPut"
                type="text"
                placeholder="Ex.: switch"
                value={tipoPut}
                onChange={(e) => setTipoPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="regiaoIdPut">ID da região *</label>
              <input
                id="regiaoIdPut"
                type="number"
                placeholder="Ex.: 7"
                value={regiaoIdPut}
                onChange={(e) => setRegiaoIdPut(e.target.value)}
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
          <h2>Equipamentos cadastrados</h2>
          <span className="etiqueta">{total}</span>
        </div>

        {lista.length === 0 ? (
          <p className="lista-vazia">Nenhum equipamento encontrado.</p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Região</th>
                  <th>Fabricante</th>
                  <th>Modelo</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((item) => (
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir os detalhes"
                    onClick={() =>
                      navegar("/equipamentos/" + item.id)
                    }
                  >
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                    <td>{item.tipo}</td>
                    <td>{item.regiao_nome || "—"}</td>
                    <td>{item.fabricante_nome || "—"}</td>
                    <td>{item.modelo_nome || "—"}</td>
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
