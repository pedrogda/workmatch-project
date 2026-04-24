/**
 * Módulo API - Centraliza todas as chamadas HTTP para o back-end
 * Base URL do servidor Java/Spark + PostgreSQL
 */
const BASE_URL =
  window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
    ? "http://localhost:4567"           // quando estiver testando local
    : "https://workmatch.onrender.com"; // URL do backend no Render

/**
 * Função auxiliar para fazer requisições HTTP
 * @param {string} endpoint - Rota da API (ex: "/vagas")
 * @param {object} options - Configurações da requisição (method, body, etc)
 * @returns {Promise<any>} - Resposta da API em JSON (quando houver)
 */
async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const config = {
    method: options.method || "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(options.headers || {}),
    },
    ...options,
  };

  // se body veio como objeto, serializa
  if (config.body && typeof config.body === "object") {
    config.body = JSON.stringify(config.body);
  }

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, config);

    // tenta ler corpo como json (mesmo em erro)
    let data = null;
    const contentType = res.headers.get("content-type") || "";
    if (contentType.includes("application/json")) {
      try {
        data = await res.json();
      } catch {}
    }

    if (!res.ok) {
      const msg =
        (data && (data.error || data.message)) ||
        `Erro HTTP ${res.status}`;
      throw new Error(msg);
    }

    return data; // pode ser null quando não há corpo
  } catch (err) {
    console.error(`Erro na requisição ${endpoint}:`, err);
    throw err;
  }
}

/* ======== Export da API ======== */
export const api = {
  request,

  // -------- AUTH --------
  login: (email, senha) =>
    request("/auth/login", { method: "POST", body: { email, senha } }),

  
  register: (payload) =>
    request("/auth/cadastro", { method: "POST", body: payload }),

  // -------- VAGAS --------
  listarVagas: () => request("/vagas"),
  obterVaga: (id) => request(`/vagas/${id}`),
  criarVaga: (payload) =>
    request("/vagas", { method: "POST", body: payload }),
  atualizarVaga: (id, payload) =>
    request(`/vagas/${id}`, { method: "PUT", body: payload }),
  removerVaga: (id) => request(`/vagas/${id}`, { method: "DELETE" }),

  // -------- EMPRESAS --------
  listarEmpresas: () => request("/empresas"),
  obterEmpresa: (id) => request(`/empresas/${id}`),
  criarEmpresa: (payload) =>
    request("/empresas", { method: "POST", body: payload }),
  atualizarEmpresa: (id, payload) =>
    request(`/empresas/${id}`, { method: "PUT", body: payload }),
  removerEmpresa: (id) => request(`/empresas/${id}`, { method: "DELETE" }),

 

  // -------- ESTUDANTES (para editar-perfil do estudante) --------
  obterEstudante: (id) => request(`/estudantes/${id}`),
  atualizarEstudante: (id, payload) =>
    request(`/estudantes/${id}`, { method: "PUT", body: payload }),

  // -------- CURRÍCULOS (para modal de currículo) --------
  // use o alias que sugeri no backend:
  obterCurriculoPorEstudante: (idEstudante) =>
    request(`/curriculos/por-estudante/${idEstudante}`),
  obterCurriculo: (id) => request(`/curriculos/${id}`),
  criarCurriculo: (payload) =>
    request(`/curriculos`, { method: "POST", body: payload }),
  atualizarCurriculo: (id, payload) =>
    request(`/curriculos/${id}`, { method: "PUT", body: payload }),

  /* ======== CANDIDATURAS ======== */
  criarCandidatura: (payload) =>
    request("/candidaturas", { method: "POST", body: payload }),
  listarCandidaturasPorEstudante: (idEstudante) =>
    request(`/candidaturas/por-estudante/${idEstudante}`),
  listarCandidaturas: () => request("/candidaturas"),
  obterCandidatura: (id) => request(`/candidaturas/${id}`),
  removerCandidatura: (id) => request(`/candidaturas/${id}`, { method: "DELETE" }),
  atualizarStatusCandidatura: (id, payload) =>
  request(`/candidaturas/${id}/status`, {
    method: "PUT",
    body: payload,
  }),


  obterUsuarioPorEstudante: (idEstudante) =>
  request(`/usuarios/por-estudante/${idEstudante}`),
};






if (typeof window !== "undefined") {
  window.api = api;
}
