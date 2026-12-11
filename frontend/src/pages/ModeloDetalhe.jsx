import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

export default function ModeloDetalhe() {
  const { id } = useParams();
  const navegar = useNavigate();

  // ---- estados da página ----
  const [modelo, setModelo] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // ---- equipamentos usando este modelo ----
  const [equipamentos, setEquipamentos] = useState([]);
  const [paginaEquipamentos, setPaginaEquipamentos] = useState(1);
  const [paginasEquipamentos, setPaginasEquipamentos] = useState(1);
  const [totalEquipamentos, setTotalEquipamentos] = useState(0);

  // ---- interfaces do modelo ----
  const [interfaces, setInterfaces] = useState([]);
  const [paginaInterfaces, setPaginaInterfaces] = useState(1);
  const [paginasInterfaces, setPaginasInterfaces] = useState(1);
  const [totalInterfaces, setTotalInterfaces] = useState(0);
  const [buscaInterface, setBuscaInterface] = useState("");
  const [buscaInterfaceAplicada, setBuscaInterfaceAplicada] = useState("");

  // ---- portas de alimentação do modelo ----
  const [portas, setPortas] = useState([]);
  const [paginaPortas, setPaginaPortas] = useState(1);
  const [paginasPortas, setPaginasPortas] = useState(1);
  const [totalPortas, setTotalPortas] = useState(0);
  const [buscaPorta, setBuscaPorta] = useState("");
  const [buscaPortaAplicada, setBuscaPortaAplicada] = useState("");

  // ---- atualizar modelo ----
  const [fabricanteId, setFabricanteId] = useState("");
  const [nomeModelo, setNomeModelo] = useState("");
  const [alturaU, setAlturaU] = useState("");
  const [profundidadeCompleta, setProfundidadeCompleta] = useState(false);
  const [fluxoAr, setFluxoAr] = useState("");
  const [peso, setPeso] = useState("");
  const [unidadePeso, setUnidadePeso] = useState("");

  // ---- nova interface ----
  const [nomeInterface, setNomeInterface] = useState("");
  const [tipoInterface, setTipoInterface] = useState("");
  const [habilitadaInterface, setHabilitadaInterface] = useState(true);
  const [gerenciamentoInterface, setGerenciamentoInterface] = useState(false);

  // ---- nova porta de alimentação ----
  const [nomePorta, setNomePorta] = useState("");
  const [tipoPorta, setTipoPorta] = useState("");
  const [descricaoPorta, setDescricaoPorta] = useState("");

  // ---- carregar equipamentos do modelo ----
  const carregarEquipamentos = async (paginaAtual) => {
    const resposta = await axios.get(
      "/api/equipamentos?modelo_id=" + id + "&pagina=" + paginaAtual,
    );
    setEquipamentos(resposta.data.itens);
    setPaginasEquipamentos(Math.max(resposta.data.paginacao.paginas, 1));
    setTotalEquipamentos(resposta.data.paginacao.total);
    setPaginaEquipamentos(paginaAtual);
  };

  // ---- carregar interfaces do modelo ----
  const carregarInterfaces = async (paginaAtual, termo) => {
    let url =
      "/api/modelos/" + id + "/interfaces?pagina=" + paginaAtual;

    if (termo !== "") {
      url += "&busca=" + encodeURIComponent(termo);
    }

    const resposta = await axios.get(url);
    setInterfaces(resposta.data.itens);
    setPaginasInterfaces(Math.max(resposta.data.paginacao.paginas, 1));
    setTotalInterfaces(resposta.data.paginacao.total);
    setPaginaInterfaces(paginaAtual);
  };

  // ---- carregar portas do modelo ----
  const carregarPortas = async (paginaAtual, termo) => {
    let url =
      "/api/modelos/" +
      id +
      "/portas-alimentacao?pagina=" +
      paginaAtual;

    if (termo !== "") {
      url += "&busca=" + encodeURIComponent(termo);
    }

    const resposta = await axios.get(url);
    setPortas(resposta.data.itens);
    setPaginasPortas(Math.max(resposta.data.paginacao.paginas, 1));
    setTotalPortas(resposta.data.paginacao.total);
    setPaginaPortas(paginaAtual);
  };

  // ---- carregar o modelo ----
  const carregar = async () => {
    try {
      const resposta = await axios.get("/api/modelos/" + id);
      const item = resposta.data.item;

      setModelo(item);

      // formulário de atualização preenchido
      setFabricanteId(String(item.fabricante_id));
      setNomeModelo(item.modelo);
      setAlturaU(item.altura_u != null ? String(item.altura_u) : "");
      setProfundidadeCompleta(item.profundidade_completa);
      setFluxoAr(item.fluxo_ar || "");
      setPeso(item.peso != null ? String(item.peso) : "");
      setUnidadePeso(item.unidade_peso || "");

      await carregarEquipamentos(1);
      await carregarInterfaces(1, "");
      await carregarPortas(1, "");
      setErro("");
    } catch (erroRequisicao) {
      setErro(
        erroRequisicao.response?.data?.erro ||
          "Modelo não encontrado.",
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [id]);

  // ---- buscar interface por nome ----
  const buscarInterface = async (evento) => {
    evento.preventDefault();
    const termo = buscaInterface.trim();

    if (termo === "") {
      setBuscaInterfaceAplicada("");
      await carregarInterfaces(1, "");
      return;
    }

    setBuscaInterfaceAplicada(termo);
    await carregarInterfaces(1, termo);
  };

  // ---- limpar busca de interface ----
  const limparBuscaInterface = () => {
    setBuscaInterface("");
    setBuscaInterfaceAplicada("");
    carregarInterfaces(1, "");
  };

  // ---- buscar porta por nome ----
  const buscarPorta = async (evento) => {
    evento.preventDefault();
    const termo = buscaPorta.trim();

    if (termo === "") {
      setBuscaPortaAplicada("");
      await carregarPortas(1, "");
      return;
    }

    setBuscaPortaAplicada(termo);
    await carregarPortas(1, termo);
  };

  // ---- limpar busca de porta ----
  const limparBuscaPorta = () => {
    setBuscaPorta("");
    setBuscaPortaAplicada("");
    carregarPortas(1, "");
  };

  // ---- atualizar modelo ----
  const atualizarModelo = async (evento) => {
    evento.preventDefault();

    try {
      await axios.put("/api/modelos/" + id, {
        fabricante_id: fabricanteId,
        modelo: nomeModelo,
        altura_u: alturaU,
        profundidade_completa: profundidadeCompleta,
        fluxo_ar: fluxoAr,
        peso: peso,
        unidade_peso: unidadePeso,
      });

      alert("Modelo atualizado!");
      carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao atualizar.");
    }
  };

  // ---- excluir modelo ----
  const excluirModelo = async () => {
    const confirmar = window.confirm(
      "Deseja excluir o modelo " + modelo.modelo + "?",
    );

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete("/api/modelos/" + id);
      alert("Modelo excluído!");
      navegar("/modelos");
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao excluir.");
    }
  };

  // ---- cadastrar interface ----
  const cadastrarInterface = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/modelos/" + id + "/interfaces", {
        nome: nomeInterface,
        tipo: tipoInterface,
        habilitada: habilitadaInterface,
        gerenciamento: gerenciamentoInterface,
      });

      alert("Interface cadastrada!");
      setNomeInterface("");
      setTipoInterface("");
      setHabilitadaInterface(true);
      setGerenciamentoInterface(false);

      await carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- excluir interface ----
  const excluirInterface = async (interfaceId) => {
    const confirmar = window.confirm(
      "Deseja excluir esta interface?",
    );

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete("/api/interfaces-modelo/" + interfaceId);
      alert("Interface excluída!");
      await carregar();
    } catch (erroRequisicao) {
      alert(
        erroRequisicao.response?.data?.erro || "Erro ao excluir.",
      );
    }
  };

  // ---- cadastrar porta de alimentação ----
  const cadastrarPorta = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/modelos/" + id + "/portas-alimentacao", {
        nome: nomePorta,
        tipo: tipoPorta,
        descricao: descricaoPorta,
      });

      alert("Porta de alimentação cadastrada!");
      setNomePorta("");
      setTipoPorta("");
      setDescricaoPorta("");

      await carregar();
    } catch (erroRequisicao) {
      alert(
        erroRequisicao.response?.data?.erro || "Erro ao cadastrar.",
      );
    }
  };

  // ---- excluir porta de alimentação ----
  const excluirPorta = async (portaId) => {
    const confirmar = window.confirm(
      "Deseja excluir esta porta de alimentação?",
    );

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete("/api/portas-alimentacao/" + portaId);
      alert("Porta de alimentação excluída!");
      await carregar();
    } catch (erroRequisicao) {
      alert(
        erroRequisicao.response?.data?.erro || "Erro ao excluir.",
      );
    }
  };

  if (carregando) {
    return <p className="carregando">Carregando…</p>;
  }

  if (erro) {
    return (
      <>
        <p className="caminho-pagina">
          <Link to="/modelos">Modelos</Link>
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
        <Link to="/modelos">Modelos</Link> / {modelo.modelo}
      </p>

      <section className="titulo-pagina">
        <span className="etiqueta">MODELO</span>
        <h1>{modelo.modelo}</h1>
        <p>Características e componentes do modelo.</p>
      </section>

      <div className="grade">
        {/* ---------- informações ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Informações</h2>
            <span className="etiqueta">ID {modelo.id}</span>
          </div>

          <div className="lista-regioes">
            <p>
              <strong>Modelo:</strong> {modelo.modelo}
            </p>
            <p>
              <strong>Fabricante:</strong>{" "}
              {modelo.fabricante_nome || "—"}
            </p>
            <p>
              <strong>Altura (U):</strong> {modelo.altura_u}
            </p>
            <p>
              <strong>Profundidade completa:</strong>{" "}
              {modelo.profundidade_completa ? "Sim" : "Não"}
            </p>
            <p>
              <strong>Fluxo de ar:</strong> {modelo.fluxo_ar || "—"}
            </p>
            <p>
              <strong>Peso:</strong>{" "}
              {modelo.peso != null
                ? modelo.peso + " " + (modelo.unidade_peso || "")
                : "—"}
            </p>
            <p>
              <strong>Interfaces:</strong> {totalInterfaces}
            </p>
            <p>
              <strong>Portas de alimentação:</strong> {totalPortas}
            </p>
            <p>
              <strong>Equipamentos usando:</strong> {totalEquipamentos}
            </p>
          </div>

          <div className="acoes espaco-topo">
            <button
              type="button"
              className="botao-perigo"
              onClick={excluirModelo}
            >
              Excluir modelo
            </button>
          </div>
        </div>

        {/* ---------- atualizar modelo ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atualizar modelo</h2>
          </div>

          <form className="formulario" onSubmit={atualizarModelo}>
            <div className="campo">
              <label htmlFor="fabricanteId">ID do fabricante *</label>
              <input
                id="fabricanteId"
                type="number"
                value={fabricanteId}
                onChange={(e) => setFabricanteId(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="nomeModeloAtual">Modelo *</label>
              <input
                id="nomeModeloAtual"
                type="text"
                value={nomeModelo}
                onChange={(e) => setNomeModelo(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="alturaUAtual">Altura (U)</label>
              <input
                id="alturaUAtual"
                type="number"
                step="0.5"
                value={alturaU}
                onChange={(e) => setAlturaU(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="fluxoArAtual">Fluxo de ar</label>
              <input
                id="fluxoArAtual"
                type="text"
                value={fluxoAr}
                onChange={(e) => setFluxoAr(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="pesoAtual">Peso</label>
              <input
                id="pesoAtual"
                type="number"
                step="0.01"
                value={peso}
                onChange={(e) => setPeso(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="unidadePesoAtual">Unidade do peso</label>
              <input
                id="unidadePesoAtual"
                type="text"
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
              Salvar alterações
            </button>
          </form>
        </div>

        {/* ---------- nova interface ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Nova interface</h2>
          </div>

          <form className="formulario" onSubmit={cadastrarInterface}>
            <div className="campo">
              <label htmlFor="nomeInterface">Nome *</label>
              <input
                id="nomeInterface"
                type="text"
                placeholder="Ex.: FastEthernet0/1"
                value={nomeInterface}
                onChange={(e) => setNomeInterface(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="tipoInterface">Tipo *</label>
              <input
                id="tipoInterface"
                type="text"
                placeholder="Ex.: 100base-tx"
                value={tipoInterface}
                onChange={(e) => setTipoInterface(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label>
                <input
                  type="checkbox"
                  checked={habilitadaInterface}
                  onChange={(e) =>
                    setHabilitadaInterface(e.target.checked)
                  }
                />{" "}
                Habilitada
              </label>
            </div>

            <div className="campo">
              <label>
                <input
                  type="checkbox"
                  checked={gerenciamentoInterface}
                  onChange={(e) =>
                    setGerenciamentoInterface(e.target.checked)
                  }
                />{" "}
                Gerenciada
              </label>
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar interface
            </button>
          </form>
        </div>

        {/* ---------- nova porta ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Nova porta de alimentação</h2>
          </div>

          <form className="formulario" onSubmit={cadastrarPorta}>
            <div className="campo">
              <label htmlFor="nomePorta">Nome *</label>
              <input
                id="nomePorta"
                type="text"
                placeholder="Ex.: Power1"
                value={nomePorta}
                onChange={(e) => setNomePorta(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="tipoPorta">Tipo *</label>
              <input
                id="tipoPorta"
                type="text"
                placeholder="Ex.: AC 110V"
                value={tipoPorta}
                onChange={(e) => setTipoPorta(e.target.value)}
                required
              />
            </div>

            <div className="campo">
              <label htmlFor="descricaoPorta">Descrição</label>
              <input
                id="descricaoPorta"
                type="text"
                placeholder="Opcional"
                value={descricaoPorta}
                onChange={(e) => setDescricaoPorta(e.target.value)}
              />
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar porta
            </button>
          </form>
        </div>

        {/* ---------- atalhos ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atalhos</h2>
          </div>

          <div className="acoes">
            {modelo.fabricante_id && (
              <Link
                className="botao botao-secundario"
                to={"/fabricantes/" + modelo.fabricante_id}
              >
                Abrir fabricante
              </Link>
            )}
            <Link className="botao botao-secundario" to="/modelos">
              Voltar para modelos
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- equipamentos usando o modelo ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Equipamentos usando este modelo</h2>
          <span className="etiqueta">{totalEquipamentos}</span>
        </div>

        {equipamentos.length === 0 ? (
          <p className="lista-vazia">
            Nenhum equipamento está usando este modelo.
          </p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Região</th>
                </tr>
              </thead>
              <tbody>
                {equipamentos.map((item) => (
                  <tr
                    key={item.id}
                    className="linha-clicavel"
                    title="Clique para abrir os detalhes"
                    onClick={() => navegar("/equipamentos/" + item.id)}
                  >
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                    <td>{item.tipo}</td>
                    <td>{item.regiao_nome || "—"}</td>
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
            onClick={() =>
              carregarEquipamentos(paginaEquipamentos - 1)
            }
            disabled={paginaEquipamentos <= 1}
          >
            Anterior
          </button>

          <span className="etiqueta">
            Página {paginaEquipamentos} de {paginasEquipamentos}
          </span>

          <button
            type="button"
            className="botao-secundario"
            onClick={() =>
              carregarEquipamentos(paginaEquipamentos + 1)
            }
            disabled={paginaEquipamentos >= paginasEquipamentos}
          >
            Próxima
          </button>
        </div>
      </div>

      {/* ---------- interfaces do modelo ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Interfaces do modelo</h2>
          <span className="etiqueta">{totalInterfaces}</span>
        </div>

        <form className="formulario" onSubmit={buscarInterface}>
          <div className="campo">
            <label htmlFor="buscaInterface">Buscar interface (nome)</label>
            <input
              id="buscaInterface"
              type="text"
              placeholder="Ex.: FastEthernet0/1"
              value={buscaInterface}
              onChange={(e) => setBuscaInterface(e.target.value)}
            />
          </div>

          <div className="acoes">
            <button type="submit" className="botao">
              Buscar
            </button>
            <button
              type="button"
              className="botao-secundario"
              onClick={limparBuscaInterface}
            >
              Limpar
            </button>
          </div>
        </form>

        {interfaces.length === 0 ? (
          <p className="lista-vazia">
            Nenhuma interface encontrada.
          </p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Habilitada</th>
                  <th>Gerenciada</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {interfaces.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                    <td>{item.tipo}</td>
                    <td>{item.habilitada ? "Sim" : "Não"}</td>
                    <td>{item.gerenciamento ? "Sim" : "Não"}</td>
                    <td>
                      <button
                        type="button"
                        className="botao-perigo"
                        onClick={() => excluirInterface(item.id)}
                      >
                        Excluir
                      </button>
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
            onClick={() => carregarInterfaces(paginaInterfaces - 1, buscaInterfaceAplicada)}
            disabled={paginaInterfaces <= 1}
          >
            Anterior
          </button>

          <span className="etiqueta">
            Página {paginaInterfaces} de {paginasInterfaces}
          </span>

          <button
            type="button"
            className="botao-secundario"
            onClick={() => carregarInterfaces(paginaInterfaces + 1, buscaInterfaceAplicada)}
            disabled={paginaInterfaces >= paginasInterfaces}
          >
            Próxima
          </button>
        </div>
      </div>

      {/* ---------- portas de alimentação ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Portas de alimentação</h2>
          <span className="etiqueta">{totalPortas}</span>
        </div>

        <form className="formulario" onSubmit={buscarPorta}>
          <div className="campo">
            <label htmlFor="buscaPorta">Buscar porta (nome)</label>
            <input
              id="buscaPorta"
              type="text"
              placeholder="Ex.: Power1"
              value={buscaPorta}
              onChange={(e) => setBuscaPorta(e.target.value)}
            />
          </div>

          <div className="acoes">
            <button type="submit" className="botao">
              Buscar
            </button>
            <button
              type="button"
              className="botao-secundario"
              onClick={limparBuscaPorta}
            >
              Limpar
            </button>
          </div>
        </form>

        {portas.length === 0 ? (
          <p className="lista-vazia">
            Nenhuma porta de alimentação encontrada.
          </p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Nome</th>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {portas.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>{item.nome}</td>
                    <td>{item.tipo}</td>
                    <td>{item.descricao || "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="botao-perigo"
                        onClick={() => excluirPorta(item.id)}
                      >
                        Excluir
                      </button>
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
            onClick={() => carregarPortas(paginaPortas - 1, buscaPortaAplicada)}
            disabled={paginaPortas <= 1}
          >
            Anterior
          </button>

          <span className="etiqueta">
            Página {paginaPortas} de {paginasPortas}
          </span>

          <button
            type="button"
            className="botao-secundario"
            onClick={() => carregarPortas(paginaPortas + 1, buscaPortaAplicada)}
            disabled={paginaPortas >= paginasPortas}
          >
            Próxima
          </button>
        </div>
      </div>
    </>
  );
}
