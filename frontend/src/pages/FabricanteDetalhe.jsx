import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function FabricanteDetalhe() {
  const { id } = useParams();
  const navegar = useNavigate();

  // ---- estados ----
  const [fabricante, setFabricante] = useState(null);
  const [equipamentosUsando, setEquipamentosUsando] = useState(0);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // ---- modelos do fabricante ----
  const [modelos, setModelos] = useState([]);
  const [pagina, setPagina] = useState(1);
  const [paginas, setPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [busca, setBusca] = useState("");
  const [buscaAplicada, setBuscaAplicada] = useState("");

  // ---- atualizar fabricante ----
  const [nome, setNome] = useState("");

  // ---- novo modelo ----
  const [nomeModelo, setNomeModelo] = useState("");
  const [alturaU, setAlturaU] = useState("");
  const [fluxoAr, setFluxoAr] = useState("");
  const [peso, setPeso] = useState("");
  const [unidadePeso, setUnidadePeso] = useState("");
  const [profundidadeCompleta, setProfundidadeCompleta] = useState(false);

  // ---- carregar modelos ----
  const carregarModelos = async (paginaAtual, termo) => {
    let url =
      "/api/modelos?fabricante_id=" + id + "&pagina=" + paginaAtual;

    if (termo !== "") {
      url += "&busca=" + encodeURIComponent(termo);
    }

    const resposta = await axios.get(url);
    setModelos(resposta.data.itens);
    setPaginas(Math.max(resposta.data.paginacao.paginas, 1));
    setTotal(resposta.data.paginacao.total);
    setPagina(paginaAtual);
  };

  // ---- carregar o fabricante ----
  const carregar = async () => {
    try {
      const resposta = await axios.get("/api/fabricantes/" + id);
      setFabricante(resposta.data.item);
      setNome(resposta.data.item.nome);

      const listaEquipamentos = await axios.get(
        "/api/equipamentos?fabricante_id=" + id + "&por_pagina=1",
      );
      setEquipamentosUsando(listaEquipamentos.data.paginacao.total);

      await carregarModelos(1, "");
      setErro("");
    } catch (erroRequisicao) {
      setErro(
        erroRequisicao.response?.data?.erro ||
          "Fabricante não encontrado.",
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [id]);

  // ---- buscar modelo por ID ou nome ----
  const buscar = async (evento) => {
    evento.preventDefault();
    const termo = busca.trim();

    if (termo === "") {
      limparBusca();
      return;
    }

    // só números => abre o modelo pelo ID
    if (/^\d+$/.test(termo)) {
      navegar("/modelos/" + termo);
      return;
    }

    try {
      setBuscaAplicada(termo);
      await carregarModelos(1, termo);
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Nada encontrado.");
      setModelos([]);
      setPaginas(1);
      setTotal(0);
      setPagina(1);
    }
  };

  // ---- limpar busca ----
  const limparBusca = () => {
    setBusca("");
    setBuscaAplicada("");
    carregarModelos(1, "");
  };

  // ---- atualizar fabricante ----
  const atualizarFabricante = async (evento) => {
    evento.preventDefault();

    try {
      await axios.put("/api/fabricantes/" + id, { nome });
      alert("Fabricante atualizado!");
      carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao atualizar.");
    }
  };

  // ---- excluir fabricante ----
  const excluirFabricante = async () => {
    let mensagem = "Deseja excluir o fabricante " + fabricante.nome + "?";

    if (total > 0) {
      mensagem +=
        "\n\nAtenção: existem " +
        total +
        " modelo(s) vinculados a ele.";
    }

    const confirmar = window.confirm(mensagem);

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete("/api/fabricantes/" + id);
      alert("Fabricante excluído!");
      navegar("/fabricantes");
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao excluir.");
    }
  };

  // ---- cadastrar modelo ----
  const cadastrarModelo = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/modelos", {
        fabricante_id: id,
        modelo: nomeModelo,
        altura_u: alturaU,
        profundidade_completa: profundidadeCompleta,
        fluxo_ar: fluxoAr,
        peso: peso,
        unidade_peso: unidadePeso,
      });

      alert("Modelo cadastrado!");

      setNomeModelo("");
      setAlturaU("");
      setFluxoAr("");
      setPeso("");
      setUnidadePeso("");
      setProfundidadeCompleta(false);

      await carregarModelos(1, buscaAplicada);
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  if (carregando) {
    return <p className="carregando">Carregando…</p>;
  }

  if (erro) {
    return (
      <>
        <p className="caminho-pagina">
          <Link to="/fabricantes">Fabricantes</Link>
        </p>

        <div className="cartao">
          <p className="lista-vazia">{erro}</p>
        </div>
      </>
    );
  }

  return (
    <>
      <p className="caminho-pagina">
        <Link to="/fabricantes">Fabricantes</Link> / {fabricante.nome}
      </p>

      <section className="titulo-pagina">
        <span className="etiqueta">FABRICANTE</span>
        <h1>{fabricante.nome}</h1>
        <p>Modelos e equipamentos vinculados a este fabricante.</p>
      </section>

      <div className="grade">
        {/* ---------- informações ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Informações</h2>
            <span className="etiqueta">ID {fabricante.id}</span>
          </div>

          <div className="lista-regioes">
            <p>
              <strong>Nome:</strong> {fabricante.nome}
            </p>
            <p>
              <strong>Modelos:</strong> {total}
            </p>
            <p>
              <strong>Equipamentos usando:</strong> {equipamentosUsando}
            </p>
          </div>

          <div className="acoes espaco-topo">
            <button
              type="button"
              className="botao-perigo"
              onClick={excluirFabricante}
            >
              Excluir fabricante
            </button>
          </div>
        </div>

        {/* ---------- atualizar ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atualizar fabricante</h2>
          </div>

          <form className="formulario" onSubmit={atualizarFabricante}>
            <div className="campo">
              <label htmlFor="nome">Nome *</label>
              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="botao-principal">
              Salvar alterações
            </button>
          </form>
        </div>

        {/* ---------- novo modelo ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Novo modelo deste fabricante</h2>
          </div>

          <form className="formulario" onSubmit={cadastrarModelo}>
            <div className="campo">
              <label htmlFor="nomeModelo">Modelo *</label>
              <input
                id="nomeModelo"
                type="text"
                placeholder="Ex.: Catalyst 2960"
                value={nomeModelo}
                onChange={(e) => setNomeModelo(e.target.value)}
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
                  onChange={(e) =>
                    setProfundidadeCompleta(e.target.checked)
                  }
                />{" "}
                Profundidade completa
              </label>
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar modelo
            </button>
          </form>
        </div>

        {/* ---------- atalhos ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atalhos</h2>
          </div>

          <div className="acoes">
            <Link className="botao botao-secundario" to="/modelos">
              Ver todos os modelos
            </Link>
            <Link className="botao botao-secundario" to="/fabricantes">
              Voltar para fabricantes
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- modelos ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Modelos deste fabricante</h2>
          <span className="etiqueta">{total}</span>
        </div>

        <form className="formulario" onSubmit={buscar}>
          <div className="campo">
            <label htmlFor="buscaModelo">Buscar modelo (ID ou nome)</label>
            <input
              id="buscaModelo"
              type="text"
              placeholder="Ex.: 10 ou catalyst"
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

        {modelos.length === 0 ? (
          <p className="lista-vazia">Nenhum modelo encontrado.</p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Modelo</th>
                  <th>Altura (U)</th>
                  <th>Peso</th>
                </tr>
              </thead>
              <tbody>
                {modelos.map((item) => (
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir os detalhes"
                    onClick={() => navegar("/modelos/" + item.id)}
                  >
                    <td>{item.id}</td>
                    <td>{item.modelo}</td>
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
            onClick={() => carregarModelos(pagina - 1, buscaAplicada)}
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
            onClick={() => carregarModelos(pagina + 1, buscaAplicada)}
            disabled={pagina >= paginas}
          >
            Próxima
          </button>
        </div>
      </div>
    </>
  );
}
