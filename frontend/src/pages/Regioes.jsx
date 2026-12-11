import { useEffect, useState } from "react";
import axios from "axios";

export default function Regioes() {
  // ---- estados ----
  const [lista, setLista] = useState([]);

  const [idBusca, setIdBusca] = useState("");
  const [regiao, setRegiao] = useState(null);

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");

  const [idParaDeletar, setIdParaDeletar] = useState("");

  const [idParaPut, setIdParaPut] = useState("");
  const [nomeParaPut, setNomeParaPut] = useState("");
  const [descricaoParaPut, setDescricaoParaPut] = useState("");

  // ---- buscar todos ----
  const buscarTodos = async () => {
    const resposta = await axios.get("/api/regioes");
    setLista(resposta.data.itens); // atenção: .data.itens, não .data
  };

  // roda uma vez quando a tela abre
  useEffect(() => {
    buscarTodos();
  }, []);

  // ---- buscar por ID ----
  const buscarPorId = async (evento) => {
    evento.preventDefault();

    try {
      const resposta = await axios.get("/api/regioes/" + idBusca);
      setRegiao(resposta.data.item);
      setIdBusca("");
    } catch (erro) {
      alert(erro.response?.data?.erro || "Região não encontrada.");
    }
  };

  // ---- cadastrar ----
  const cadastrar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.post("/api/regioes", { nome, descricao });
      alert("Região cadastrada!");
      setNome("");
      setDescricao("");
      buscarTodos();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao cadastrar.");
    }
  };

  // ---- deletar ----
  const deletar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.delete("/api/regioes/" + idParaDeletar);
      alert("Região deletada!");
      setIdParaDeletar("");
      setRegiao(null);
      buscarTodos();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao deletar.");
    }
  };

  // ---- atualizar (PUT = registro completo) ----
  const atualizar = async (evento) => {
    evento.preventDefault();

    try {
      await axios.put("/api/regioes/" + idParaPut, {
        nome: nomeParaPut,
        descricao: descricaoParaPut,
      });
      alert("Região atualizada!");
      setIdParaPut("");
      setNomeParaPut("");
      setDescricaoParaPut("");
      buscarTodos();
    } catch (erro) {
      alert(erro.response?.data?.erro || "Erro ao atualizar.");
    }
  };

  return (
      <div>
        <h1>Lista de Regiões</h1>

        <ul>
          {lista.map((item) => (
              <li key={item.id}>
                {item.id} — {item.nome}
              </li>
          ))}
        </ul>

        <h2>Buscar região por ID</h2>
        <form onSubmit={buscarPorId}>
          <input
              type="number"
              placeholder="Digite o ID"
              value={idBusca}
              onChange={(e) => setIdBusca(e.target.value)}
          />
          <button type="submit">Buscar</button>
        </form>

        <p>A região buscada se chama: {regiao ? regiao.nome : "—"}</p>

        <h2>Cadastrar região</h2>
        <form onSubmit={cadastrar}>
          <input
              type="text"
              placeholder="Digite o nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
          />
          <input
              type="text"
              placeholder="Digite a descrição"
              value={descricao}
              onChange={(e) => setDescricao(e.target.value)}
          />
          <button type="submit">Cadastrar</button>
        </form>

        <h2>Deletar por ID</h2>
        <form onSubmit={deletar}>
          <input
              type="number"
              placeholder="Digite o ID que será deletado"
              value={idParaDeletar}
              onChange={(e) => setIdParaDeletar(e.target.value)}
          />
          <button type="submit">Deletar</button>
        </form>

        <h2>Atualizar região (completo)</h2>
        <form onSubmit={atualizar}>
          <input
              type="number"
              placeholder="Digite o ID"
              value={idParaPut}
              onChange={(e) => setIdParaPut(e.target.value)}
          />
          <input
              type="text"
              placeholder="Digite o nome novo"
              value={nomeParaPut}
              onChange={(e) => setNomeParaPut(e.target.value)}
          />
          <input
              type="text"
              placeholder="Digite a descrição nova"
              value={descricaoParaPut}
              onChange={(e) => setDescricaoParaPut(e.target.value)}
          />
          <button type="submit">Atualizar região</button>
        </form>
      </div>
  );
}