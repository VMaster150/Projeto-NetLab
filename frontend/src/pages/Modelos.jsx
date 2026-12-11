import { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Modelos() {
  const navegar = useNavigate();

  // ---- estados ----
  const [lista, setLista] = useState([]);

  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(1);
  const [total, setTotal] = useState(0);

  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");

  const [fabricanteId, setFabricanteId] = useState("");
  const [modelo, setModelo] = useState("");
  const [alturaU, setAlturaU] = useState("");
  const [profundidadeCompleta, setProfundidadeCompleta] = useState(false);
  const [fluxoAr, setFluxoAr] = useState("");
  const [peso, setPeso] = useState("");
  const [unidadePeso, setUnidadePeso] = useState("");

  const [idParaDeletar, setIdParaDeletar] = useState("");

  const [idParaPut, setIdParaPut] = useState("");
  const [fabricanteIdPut, setFabricanteIdPut] = useState("");
  const [modeloPut, setModeloPut] = useState("");
  const [alturaUPut, setAlturaUPut] = useState("");
  const [profundidadeCompletaPut, setProfundidadeCompletaPut] = useState(false);
  const [fluxoArPut, setFluxoArPut] = useState("");
  const [pesoPut, setPesoPut] = useState("");
  const [unidadePesoPut, setUnidadePesoPut] = useState("");

  // ---- carregar uma página ----
  const carregar = async (paginaAtual, termo) => {
    let url = "/api/modelos?pagina=" + paginaAtual;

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
        const resposta = await axios.get("/api/modelos/" + termo);
        setLista([resposta.data.item]);
        setPaginas(1);
        setTotal(1);
        setPagina(1);
        setBuscaAplicada("");
      } else {
        // com letras => busca por nome do modelo ou do fabricante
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
      fabricante_id: fabricanteId,
      modelo: modelo,
      altura_u: alturaU,
      profundidade_completa: profundidadeCompleta,
      fluxo_ar: fluxoAr,
      peso: peso,
      unidade_peso: unidadePeso,
    };

    try {
      await axios.post("/api/modelos", dados);
      alert("Modelo cadastrado!");

      setFabricanteId("");
      setModelo("");
      setAlturaU("");
      setProfundidadeCompleta(false);
      setFluxoAr("");
      setPeso("");
      setUnidadePeso("");

      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- deletar ----
  const deletar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.delete("/api/modelos/" + idParaDeletar);
      alert("Modelo deletado!");
      setIdParaDeletar("");
      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao deletar.");
    }
  };

  // ---- atualizar ----
  const atualizar = async (evento) => {
    evento.preventDefault();

    const dados = {
      fabricante_id: fabricanteIdPut,
      modelo: modeloPut,
      altura_u: alturaUPut,
      profundidade_completa: profundidadeCompletaPut,
      fluxo_ar: fluxoArPut,
      peso: pesoPut,
      unidade_peso: unidadePesoPut,
    };

    try {
      await axios.put("/api/modelos/" + idParaPut, dados);
      alert("Modelo atualizado!");

      setIdParaPut("");
      setFabricanteIdPut("");
      setModeloPut("");
      setAlturaUPut("");
      setProfundidadeCompletaPut(false);
      setFluxoArPut("");
      setPesoPut("");
      setUnidadePesoPut("");

      limparBusca();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao atualizar.");
    }
  };

  return (
    <>
      <section className="titulo-pagina">
        <span className="etiqueta">CADASTRO</span>
        <h1>Modelos</h1>
        <p>Modelos de equipamento e suas características físicas.</p>
      </section>

      <div className="grade">
        {/* ---------- buscar ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Buscar</h2>
          </div>

          <form className="formulario" onSubmit={buscar}>
            <div className="campo">
              <label htmlFor="busca">ID, modelo ou fabricante</label>
              <input
                id="busca"
                type="text"
                placeholder="Ex.: 10 ou cisco"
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
              <label htmlFor="fabricanteId">ID do fabricante *</label>
              <input
                id="fabricanteId"
                type="number"
                placeholder="Ex.: 64"
                value={fabricanteId}
                onChange={(e) => setFabricanteId(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="modelo">Modelo *</label>
              <input
                id="modelo"
                type="text"
                placeholder="Digite o nome do modelo"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="alturaU">Altura (U)</label>
              <input
                id="alturaU"
                type="number"
                step="0.5"
                placeholder="Ex.: 1"
                value={alturaU}
                onChange={(e) => setAlturaU(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="fluxoAr">Fluxo de ar</label>
              <input
                id="fluxoAr"
                type="text"
                placeholder="Ex.: frontal"
                value={fluxoAr}
                onChange={(e) => setFluxoAr(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="peso">Peso</label>
              <input
                id="peso"
                type="number"
                step="0.01"
                placeholder="Ex.: 5.5"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="unidadePeso">Unidade do peso</label>
              <input
                id="unidadePeso"
                type="text"
                placeholder="Ex.: kg"
                value={unidadePeso}
                onChange={(e) => setUnidadePeso(e.target.value)}
              />
            </div>

            <div className="campo">
              <label>
                <input
                  type="checkbox"
                  checked={profundidadeCompleta}
                  onChange={(e) => setProfundidadeCompleta(e.target.checked)}
                />{" "}
                Profundidade completa
              </label>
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
              <label htmlFor="idParaPut">ID do modelo *</label>
              <input
                id="idParaPut"
                type="number"
                placeholder="Digite o ID"
                value={idParaPut}
                onChange={(e) => setIdParaPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="fabricanteIdPut">ID do fabricante *</label>
              <input
                id="fabricanteIdPut"
                type="number"
                placeholder="Ex.: 64"
                value={fabricanteIdPut}
                onChange={(e) => setFabricanteIdPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="modeloPut">Modelo *</label>
              <input
                id="modeloPut"
                type="text"
                placeholder="Digite o nome do modelo"
                value={modeloPut}
                onChange={(e) => setModeloPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="alturaUPut">Altura (U)</label>
              <input
                id="alturaUPut"
                type="number"
                step="0.5"
                placeholder="Ex.: 1"
                value={alturaUPut}
                onChange={(e) => setAlturaUPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="fluxoArPut">Fluxo de ar</label>
              <input
                id="fluxoArPut"
                type="text"
                placeholder="Ex.: frontal"
                value={fluxoArPut}
                onChange={(e) => setFluxoArPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="pesoPut">Peso</label>
              <input
                id="pesoPut"
                type="number"
                step="0.01"
                placeholder="Ex.: 5.5"
                value={pesoPut}
                onChange={(e) => setPesoPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="unidadePesoPut">Unidade do peso</label>
              <input
                id="unidadePesoPut"
                type="text"
                placeholder="Ex.: kg"
                value={unidadePesoPut}
                onChange={(e) => setUnidadePesoPut(e.target.value)}
              />
            </div>

            <div className="campo">
              <label>
                <input
                  type="checkbox"
                  checked={profundidadeCompletaPut}
                  onChange={(e) =>
                    setProfundidadeCompletaPut(e.target.checked)
                  }
                />{" "}
                Profundidade completa
              </label>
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
          <h2>Modelos cadastrados</h2>
          <span className="etiqueta">{total}</span>
        </div>

        {lista.length === 0 ? (
          <p className="lista-vazia">Nenhum modelo encontrado.</p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Modelo</th>
                  <th>Fabricante</th>
                  <th>Altura (U)</th>
                  <th>Peso</th>
                </tr>
              </thead>
              <tbody>
                {lista.map((item) => (
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir os detalhes"
                    onClick={() => navegar("/modelos/" + item.id)}
                  >
                    <td>{item.id}</td>
                    <td>{item.modelo}</td>
                    <td>{item.fabricante_nome || "—"}</td>
                    <td>{item.altura_u}</td>
                    <td>
                      {item.peso
                        ? item.peso + " " + (item.unidade_peso || "")
                        : "—"}
                    </td>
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
