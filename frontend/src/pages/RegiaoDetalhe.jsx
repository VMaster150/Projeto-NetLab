import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function RegiaoDetalhe() {
  const { id } = useParams();
  const navegar = useNavigate();

  // ---- estados ----
  const [regiao, setRegiao] = useState(null);
  const [subregioes, setSubregioes] = useState([]);
  const [equipamentos, setEquipamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // ---- nova sub-região ----
  const [nomeSub, setNomeSub] = useState("");
  const [descricaoSub, setDescricaoSub] = useState("");

  // ---- novo equipamento ----
  const [nomeEquipamento, setNomeEquipamento] = useState("");
  const [tipoEquipamento, setTipoEquipamento] = useState("");
  const [fabricanteId, setFabricanteId] = useState("");
  const [modeloId, setModeloId] = useState("");

  // ---- carregar a região ----
  const carregar = async () => {
    try {
      const resposta = await axios.get("/api/regioes/" + id);

      setRegiao(resposta.data.item);
      setSubregioes(resposta.data.subregioes);

      const lista = await axios.get(
        "/api/equipamentos?regiao_id=" + id + "&por_pagina=100",
      );

      setEquipamentos(lista.data.itens);
      setErro("");
    } catch (erroRequisicao) {
      setErro(
        erroRequisicao.response?.data?.erro || "Região não encontrada.",
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [id]);

  // ---- cadastrar sub-região ----
  const cadastrarSubregiao = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/regioes", {
        nome: nomeSub,
        descricao: descricaoSub,
        regiao_pai_id: id,
      });

      alert("Sub-região cadastrada!");
      setNomeSub("");
      setDescricaoSub("");
      carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- cadastrar equipamento ----
  const cadastrarEquipamento = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/equipamentos", {
        nome: nomeEquipamento,
        tipo: tipoEquipamento,
        regiao_id: id,
        fabricante_id: fabricanteId,
        modelo_id: modeloId,
      });

      alert("Equipamento cadastrado!");
      setNomeEquipamento("");
      setTipoEquipamento("");
      setFabricanteId("");
      setModeloId("");
      carregar();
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
          <Link to="/regioes">Regiões</Link>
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
        <Link to="/regioes">Regiões</Link> / {regiao.nome}
      </p>

      <section className="titulo-pagina">
        <span className="etiqueta">REGIÃO</span>
        <h1>{regiao.nome}</h1>
        <p>{regiao.descricao || "Sem descrição cadastrada."}</p>
      </section>

      <div className="grade">
        {/* ---------- informações ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Informações</h2>
            <span className="etiqueta">ID {regiao.id}</span>
          </div>

          <div className="lista-regioes">
            <p>
              <strong>Nome:</strong> {regiao.nome}
            </p>
            <p>
              <strong>Descrição:</strong> {regiao.descricao || "—"}
            </p>
            <p>
              <strong>Região pai:</strong>{" "}
              {regiao.regiao_pai_id ? (
                <Link to={"/regioes/" + regiao.regiao_pai_id}>
                  {regiao.regiao_pai_nome}
                </Link>
              ) : (
                "Região principal"
              )}
            </p>
            <p>
              <strong>Sub-regiões:</strong> {subregioes.length}
            </p>
            <p>
              <strong>Equipamentos:</strong> {equipamentos.length}
            </p>
          </div>
        </div>

        {/* ---------- nova sub-região ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Nova sub-região</h2>
          </div>

          <form className="formulario" onSubmit={cadastrarSubregiao}>
            <div className="campo">
              <label htmlFor="nomeSub">Nome *</label>
              <input
                id="nomeSub"
                type="text"
                placeholder="Ex.: Rack 2"
                value={nomeSub}
                onChange={(e) => setNomeSub(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="descricaoSub">Descrição</label>
              <input
                id="descricaoSub"
                type="text"
                placeholder="Opcional"
                value={descricaoSub}
                onChange={(e) => setDescricaoSub(e.target.value)}
              />
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar sub-região
            </button>
          </form>
        </div>

        {/* ---------- novo equipamento ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Novo equipamento</h2>
          </div>

          <form className="formulario" onSubmit={cadastrarEquipamento}>
            <div className="campo">
              <label htmlFor="nomeEquipamento">Nome *</label>
              <input
                id="nomeEquipamento"
                type="text"
                placeholder="Ex.: Switch do rack 2"
                value={nomeEquipamento}
                onChange={(e) => setNomeEquipamento(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="tipoEquipamento">Tipo *</label>
              <input
                id="tipoEquipamento"
                type="text"
                placeholder="Ex.: switch, roteador"
                value={tipoEquipamento}
                onChange={(e) => setTipoEquipamento(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="fabricanteId">ID do fabricante</label>
              <input
                id="fabricanteId"
                type="number"
                placeholder="Opcional"
                value={fabricanteId}
                onChange={(e) => setFabricanteId(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="modeloId">ID do modelo</label>
              <input
                id="modeloId"
                type="number"
                placeholder="Opcional"
                value={modeloId}
                onChange={(e) => setModeloId(e.target.value)}
              />
              <small>
                Com modelo, as interfaces são criadas automaticamente.
              </small>
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar equipamento
            </button>
          </form>
        </div>

        {/* ---------- atalhos ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atalhos</h2>
          </div>

          <div className="acoes">
            <Link className="botao botao-secundario" to="/equipamentos">
              Ver todos os equipamentos
            </Link>
            <Link className="botao botao-secundario" to="/regioes">
              Voltar para regiões
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- sub-regiões ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Sub-regiões</h2>
          <span className="etiqueta">{subregioes.length}</span>
        </div>

        {subregioes.length === 0 ? (
          <p className="lista-vazia">
            Esta região ainda não possui sub-regiões.
          </p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Descrição</th>
                </tr>
              </thead>
              <tbody>
                {subregioes.map((item) => (
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir"
                    onClick={() => navegar("/regioes/" + item.id)}
                  >
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                    <td>{item.descricao || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---------- equipamentos ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Equipamentos nesta região</h2>
          <span className="etiqueta">{equipamentos.length}</span>
        </div>

        {equipamentos.length === 0 ? (
          <p className="lista-vazia">
            Nenhum equipamento cadastrado nesta região.
          </p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Fabricante</th>
                  <th>Modelo</th>
                </tr>
              </thead>
              <tbody>
                {equipamentos.map((item) => (
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir"
                    onClick={() =>
                      navegar("/equipamentos/" + item.id)
                    }
                  >
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                    <td>{item.tipo}</td>
                    <td>{item.fabricante_nome || "—"}</td>
                    <td>{item.modelo_nome || "—"}</td>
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
