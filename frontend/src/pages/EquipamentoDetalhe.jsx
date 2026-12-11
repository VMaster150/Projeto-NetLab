import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

export default function EquipamentoDetalhe() {
  const { id } = useParams();

  // ---- estados ----
  const [equipamento, setEquipamento] = useState(null);
  const [interfaces, setInterfaces] = useState([]);
  const [conexoes, setConexoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  // ---- nova interface ----
  const [nomeInterface, setNomeInterface] = useState("");
  const [tipoInterface, setTipoInterface] = useState("Ethernet");

  // ---- novo cabo ----
  const [interfaceOrigemId, setInterfaceOrigemId] = useState("");
  const [equipamentosDestino, setEquipamentosDestino] = useState([]);
  const [equipamentoDestinoId, setEquipamentoDestinoId] = useState("");
  const [interfacesDestino, setInterfacesDestino] = useState([]);
  const [interfaceDestinoId, setInterfaceDestinoId] = useState("");
  const [tipoCabo, setTipoCabo] = useState("Ethernet");
  const [descricaoCabo, setDescricaoCabo] = useState("");

  // ---- carregar o equipamento ----
  const carregar = async () => {
    try {
      const resposta = await axios.get("/api/equipamentos/" + id);

      setEquipamento(resposta.data.item);
      setInterfaces(resposta.data.interfaces);

      const listaConexoes = await axios.get(
        "/api/conexoes?equipamento_id=" + id,
      );
      setConexoes(listaConexoes.data.itens);

      const listaEquipamentos = await axios.get(
        "/api/equipamentos?por_pagina=100",
      );
      setEquipamentosDestino(
        listaEquipamentos.data.itens.filter(
          (item) => item.id !== Number(id),
        ),
      );

      setErro("");
    } catch (erroRequisicao) {
      setErro(
        erroRequisicao.response?.data?.erro ||
          "Equipamento não encontrado.",
      );
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    carregar();
  }, [id]);

  // ---- cadastrar interface ----
  const cadastrarInterface = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/equipamentos/" + id + "/interfaces", {
        nome: nomeInterface,
        tipo: tipoInterface,
      });

      alert("Interface cadastrada!");
      setNomeInterface("");
      setTipoInterface("Ethernet");
      carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- excluir interface ----
  const excluirInterface = async (interfaceId) => {
    const confirmar = window.confirm("Deseja excluir esta interface?");

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete(
        "/api/equipamentos/" + id + "/interfaces/" + interfaceId,
      );
      alert("Interface excluída!");
      carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao excluir.");
    }
  };

  // ---- carregar interfaces do equipamento destino ----
  const escolherEquipamentoDestino = async (evento) => {
    const valor = evento.target.value;

    setEquipamentoDestinoId(valor);
    setInterfaceDestinoId("");
    setInterfacesDestino([]);

    if (valor === "") {
      return;
    }

    try {
      const [listaInterfaces, listaConexoes] = await Promise.all([
        axios.get("/api/equipamentos/" + valor + "/interfaces"),
        axios.get("/api/conexoes?equipamento_id=" + valor),
      ]);

      const conectadas = new Set();

      listaConexoes.data.itens.forEach((conexao) => {
        conectadas.add(conexao.interface_origem_id);
        conectadas.add(conexao.interface_destino_id);
      });

      setInterfacesDestino(
        listaInterfaces.data.itens.filter(
          (item) => item.habilitada && !conectadas.has(item.id),
        ),
      );
    } catch (erroRequisicao) {
      alert(
        erroRequisicao.response?.data?.erro ||
          "Erro ao carregar as interfaces.",
      );
    }
  };

  // ---- conectar cabo ----
  const conectarCabo = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/conexoes", {
        interface_origem_id: interfaceOrigemId,
        interface_destino_id: interfaceDestinoId,
        tipo_cabo: tipoCabo,
        descricao: descricaoCabo,
      });

      alert("Cabo conectado!");
      setInterfaceOrigemId("");
      setEquipamentoDestinoId("");
      setInterfacesDestino([]);
      setInterfaceDestinoId("");
      setTipoCabo("Ethernet");
      setDescricaoCabo("");
      carregar();
    } catch (erroRequisicao) {
      alert(erroRequisicao.response?.data?.erro || "Erro ao conectar.");
    }
  };

  // ---- desconectar cabo ----
  const desconectar = async (conexaoId) => {
    const confirmar = window.confirm("Deseja desconectar este cabo?");

    if (!confirmar) {
      return;
    }

    try {
      await axios.delete("/api/conexoes/" + conexaoId);
      alert("Cabo desconectado!");
      carregar();
    } catch (erroRequisicao) {
      alert(
        erroRequisicao.response?.data?.erro || "Erro ao desconectar.",
      );
    }
  };

  // ---- contas auxiliares ----
  const idsConectados = new Set();

  conexoes.forEach((conexao) => {
    idsConectados.add(conexao.interface_origem_id);
    idsConectados.add(conexao.interface_destino_id);
  });

  const interfacesLivres = interfaces.filter(
    (item) => item.habilitada && !idsConectados.has(item.id),
  );

  const conexaoDaInterface = (interfaceId) =>
    conexoes.find(
      (conexao) =>
        conexao.interface_origem_id === interfaceId ||
        conexao.interface_destino_id === interfaceId,
    );

  if (carregando) {
    return <p className="carregando">Carregando…</p>;
  }

  if (erro) {
    return (
      <>
        <p className="caminho-pagina">
          <Link to="/equipamentos">Equipamentos</Link>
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
        <Link to="/equipamentos">Equipamentos</Link> /{" "}
        {equipamento.nome}
      </p>

      <section className="titulo-pagina">
        <span className="etiqueta">EQUIPAMENTO</span>
        <h1>{equipamento.nome}</h1>
        <p>
          {equipamento.tipo} em{" "}
          {equipamento.regiao_id ? (
            <Link to={"/regioes/" + equipamento.regiao_id}>
              {equipamento.regiao_nome}
            </Link>
          ) : (
            "região não informada"
          )}
        </p>
      </section>

      <div className="grade">
        {/* ---------- informações ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Informações</h2>
            <span className="etiqueta">ID {equipamento.id}</span>
          </div>

          <div className="lista-regioes">
            <p>
              <strong>Nome:</strong> {equipamento.nome}
            </p>
            <p>
              <strong>Tipo:</strong> {equipamento.tipo}
            </p>
            <p>
              <strong>Região:</strong>{" "}
              {equipamento.regiao_id ? (
                <Link to={"/regioes/" + equipamento.regiao_id}>
                  {equipamento.regiao_nome}
                </Link>
              ) : (
                "—"
              )}
            </p>
            <p>
              <strong>Fabricante:</strong>{" "}
              {equipamento.fabricante_nome || "—"}
            </p>
            <p>
              <strong>Modelo:</strong>{" "}
              {equipamento.modelo_nome || "—"}
            </p>
            <p>
              <strong>Interfaces:</strong> {interfaces.length}
            </p>
            <p>
              <strong>Conexões:</strong> {conexoes.length}
            </p>
          </div>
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
                placeholder="Ex.: eth0, Gi0/1"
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
                placeholder="Ex.: Ethernet, Fibra"
                value={tipoInterface}
                onChange={(e) => setTipoInterface(e.target.value)}
                required
              />
            </div>

            <button type="submit" className="botao-principal">
              Cadastrar interface
            </button>
          </form>
        </div>

        {/* ---------- novo cabo ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Adicionar cabo</h2>
          </div>

          <form className="formulario" onSubmit={conectarCabo}>
            <div className="campo">
              <label htmlFor="interfaceOrigemId">
                Interface de origem *
              </label>
              <select
                id="interfaceOrigemId"
                value={interfaceOrigemId}
                onChange={(e) => setInterfaceOrigemId(e.target.value)}
                required
              >
                <option value="">Selecione...</option>
                {interfacesLivres.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome} ({item.tipo})
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="equipamentoDestinoId">
                Equipamento de destino *
              </label>
              <select
                id="equipamentoDestinoId"
                value={equipamentoDestinoId}
                onChange={escolherEquipamentoDestino}
                required
              >
                <option value="">Selecione...</option>
                {equipamentosDestino.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome} (ID {item.id})
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="interfaceDestinoId">
                Interface de destino *
              </label>
              <select
                id="interfaceDestinoId"
                value={interfaceDestinoId}
                onChange={(e) => setInterfaceDestinoId(e.target.value)}
                disabled={equipamentoDestinoId === ""}
                required
              >
                <option value="">Selecione...</option>
                {interfacesDestino.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nome} ({item.tipo})
                  </option>
                ))}
              </select>
            </div>

            <div className="campo">
              <label htmlFor="tipoCabo">Tipo de cabo</label>
              <input
                id="tipoCabo"
                type="text"
                placeholder="Ex.: Ethernet"
                value={tipoCabo}
                onChange={(e) => setTipoCabo(e.target.value)}
              />
            </div>

            <div className="campo">
              <label htmlFor="descricaoCabo">Descrição</label>
              <input
                id="descricaoCabo"
                type="text"
                placeholder="Opcional"
                value={descricaoCabo}
                onChange={(e) => setDescricaoCabo(e.target.value)}
              />
            </div>

            <button type="submit" className="botao-principal">
              Conectar cabo
            </button>
          </form>
        </div>

        {/* ---------- atalhos ---------- */}
        <div className="cartao">
          <div className="cabecalho-cartao">
            <h2>Atalhos</h2>
          </div>

          <div className="acoes">
            {equipamento.regiao_id && (
              <Link
                className="botao botao-secundario"
                to={"/regioes/" + equipamento.regiao_id}
              >
                Abrir região
              </Link>
            )}
            <Link className="botao botao-secundario" to="/equipamentos">
              Voltar para equipamentos
            </Link>
          </div>
        </div>
      </div>

      {/* ---------- interfaces ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Interfaces</h2>
          <span className="etiqueta">{interfaces.length}</span>
        </div>

        {interfaces.length === 0 ? (
          <p className="lista-vazia">
            Nenhuma interface cadastrada. Use o formulário acima.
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
                  <th>Situação</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {interfaces.map((item) => {
                  const conexao = conexaoDaInterface(item.id);

                  return (
                    <tr key={item.id}>
                      <td>{item.id}</td>
                      <td>{item.nome}</td>
                      <td>{item.tipo}</td>
                      <td>{item.habilitada ? "Sim" : "Não"}</td>
                      <td>
                        {conexao ? (
                          <>
                            <span className="etiqueta conectado">
                              Conectada
                            </span>{" "}
                            <small>
                              {conexao.interface_origem_id === item.id
                                ? conexao.equipamento_destino_nome +
                                  " / " +
                                  conexao.interface_destino_nome
                                : conexao.equipamento_origem_nome +
                                  " / " +
                                  conexao.interface_origem_nome}
                            </small>
                          </>
                        ) : (
                          <span className="etiqueta disponivel">
                            Livre
                          </span>
                        )}
                      </td>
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
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ---------- conexões ---------- */}
      <div className="cartao espaco-topo">
        <div className="cabecalho-cartao">
          <h2>Cabos conectados</h2>
          <span className="etiqueta">{conexoes.length}</span>
        </div>

        {conexoes.length === 0 ? (
          <p className="lista-vazia">
            Nenhum cabo conectado neste equipamento.
          </p>
        ) : (
          <div className="tabela-responsiva">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Origem</th>
                  <th>Destino</th>
                  <th>Tipo</th>
                  <th>Descrição</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {conexoes.map((item) => (
                  <tr key={item.id}>
                    <td>{item.id}</td>
                    <td>
                      <Link
                        to={
                          "/equipamentos/" +
                          item.equipamento_origem_id
                        }
                      >
                        {item.equipamento_origem_nome}
                      </Link>{" "}
                      / {item.interface_origem_nome}
                    </td>
                    <td>
                      <Link
                        to={
                          "/equipamentos/" +
                          item.equipamento_destino_id
                        }
                      >
                        {item.equipamento_destino_nome}
                      </Link>{" "}
                      / {item.interface_destino_nome}
                    </td>
                    <td>{item.tipo_cabo}</td>
                    <td>{item.descricao || "—"}</td>
                    <td>
                      <button
                        type="button"
                        className="botao-perigo"
                        onClick={() => desconectar(item.id)}
                      >
                        Desconectar
                      </button>
                    </td>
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
