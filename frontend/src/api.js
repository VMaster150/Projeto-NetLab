const BASE = "/api";

export class ApiError extends Error {
  constructor(mensagem, status) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

async function requisitar(caminho, { metodo = "GET", corpo } = {}) {
  const resposta = await fetch(BASE + caminho, {
    method: metodo,
    credentials: "same-origin",
    headers:
      corpo === undefined ? undefined : { "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    throw new ApiError(
      dados?.erro || `Erro ${resposta.status}.`,
      resposta.status,
    );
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
  entrar: (usuario, senha) =>
    requisitar("/login", { metodo: "POST", corpo: { usuario, senha } }),
  sair: () => requisitar("/logout", { metodo: "POST" }),
  atual: () => requisitar("/me"),
};
