const BASE = "/api";

export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requisitar(caminho, { metodo = "GET", corpo } = {}) {
  const temCorpo = corpo !== undefined;

  const resposta = await fetch(`${BASE}${caminho}`, {
    method: metodo,
    credentials: "same-origin",
    headers: temCorpo ? { "Content-Type": "application/json" } : undefined,
    body: temCorpo ? JSON.stringify(corpo) : undefined,
  });

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new ApiError(dados?.erro || `Erro ${resposta.status}.`, resposta.status);
  }

  return dados;
}

export const api = {
  get: (caminho) => requisitar(caminho),
  post: (caminho, corpo) => requisitar(caminho, { metodo: "POST", corpo }),
  put: (caminho, corpo) => requisitar(caminho, { metodo: "PUT", corpo }),
  del: (caminho) => requisitar(caminho, { metodo: "DELETE" }),
};

export const sessao = {
  entrar: (usuario, senha) => api.post("/login", { usuario, senha }),
  sair: () => api.post("/logout"),
  atual: () => api.get("/me"),
};