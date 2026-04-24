
import { api } from "./api.js";


function salvarSessao(token, usuario) {
  localStorage.setItem("token", token || "session-token"); // garante não-vazio
  localStorage.setItem("usuario", JSON.stringify(usuario));
}
function obterUsuarioLogado() {
  try { return JSON.parse(localStorage.getItem("usuario")); } catch { return null; }
}
function estaAutenticado() {
  const t = localStorage.getItem("token");
  const u = localStorage.getItem("usuario");
  return !!t && !!u;
}
function limparSessao() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}
function toast(msg) {
  const box = document.createElement("div");
  box.textContent = msg;
  Object.assign(box.style, {
    position: "fixed", bottom: "20px", right: "20px", padding: "10px 14px",
    borderRadius: "10px", color: "#fff", background: "#2563eb",
    boxShadow: "0 6px 18px rgba(0,0,0,.12)", zIndex: 9999
  });
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2000);
}

// ---- elementos ----
const tabLogin = document.getElementById("tabLogin");
const tabRegistro = document.getElementById("tabRegistro");
const formLogin = document.getElementById("formLogin");
const formRegistro = document.getElementById("formRegistro");

// alternar abas
function mostrarLogin() {
  tabLogin?.classList.add("btn-primary"); tabLogin?.classList.remove("btn-secondary");
  tabRegistro?.classList.add("btn-secondary"); tabRegistro?.classList.remove("btn-primary");
  formLogin?.classList.remove("hidden"); formRegistro?.classList.add("hidden");
}
function mostrarRegistro() {
  tabRegistro?.classList.add("btn-primary"); tabRegistro?.classList.remove("btn-secondary");
  tabLogin?.classList.add("btn-secondary"); tabLogin?.classList.remove("btn-primary");
  formRegistro?.classList.remove("hidden"); formLogin?.classList.add("hidden");
}
tabLogin?.addEventListener("click", mostrarLogin);
tabRegistro?.addEventListener("click", mostrarRegistro);
mostrarLogin();


// se já estiver logado, manda pra página adequada
if (estaAutenticado()) {
  window.location.href = "index.html";
}



// --- LOGIN ---
formLogin?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("loginEmail").value.trim();
  const senha = document.getElementById("loginSenha").value.trim();
  if (!email || !senha) { toast("Informe email e senha!"); return; }

  try {
    const resp = await api.login(email, senha);
    // backend retorna: { ok:true, tipo:"estudante"| "empresa", id_estudante?, id_empresa? }
    const usuario = {
      email,
      tipo: resp.tipo,
      id_estudante: resp.id_estudante ?? null,
      id_empresa: resp.id_empresa ?? null
    };
    salvarSessao("session-token", usuario); // se tiver JWT no futuro, troque aqui
    toast("Login realizado!");
    setTimeout(() => {
      window.location.href = "index.html";

    }, 400);
  } catch (err) {
    toast("Erro no login");
    console.error(err);
  }
});

// --- REGISTRO ---
formRegistro?.addEventListener("submit", async (e) => {
  e.preventDefault();
  const email = document.getElementById("registroEmail").value.trim();
  const senha = document.getElementById("registroSenha").value.trim();
  const confirmar = document.getElementById("confirmarSenha").value.trim();
  const tipo = document.getElementById("tipo").value;

  if (!email || !senha || !confirmar || !tipo) { toast("Preencha todos os campos!"); return; }
  if (senha !== confirmar) { toast("As senhas não coincidem!"); return; }

  try {
    await api.register({ email, senha, tipo }); // usa /auth/cadastro|/auth/register conforme seu api.js
    toast("Conta criada! Faça login.");
    mostrarLogin();
  } catch (err) {
    toast("Erro ao cadastrar");
    console.error(err);
  }
});

// logout global opcional
export function logout() { limparSessao(); window.location.href = "auth.html"; }
window.logout = logout;
