// js/vagas.js
import { api } from "./api.js";

const form = document.getElementById("formFiltros");
const grid = document.getElementById("lista-vagas");
(function(){
  try {
    const user = JSON.parse(localStorage.getItem("usuario") || "null");
    const tipo = (user?.tipo || user?.perfil || user?.role || "").toLowerCase();
    if (tipo === "empresa") {
      document.querySelectorAll('button[data-apply]').forEach(btn => btn.style.display = "none");
    }
  } catch {}
})();


const fmtMoeda = (v) =>
  (v || v === 0)
    ? new Intl.NumberFormat("pt-BR",{ style:"currency", currency:"BRL" }).format(v)
    : "A combinar";


const fmtData = (val) => {
  if (!val) return "-";

 
  if (typeof val === "string") {
    const d = new Date(val);
    return isNaN(d.getTime()) ? "-" :
      d.toLocaleDateString("pt-BR", { day:"2-digit", month:"2-digit", year:"numeric" });
  }

 
  if (typeof val === "object" && val.date) {
    const y = val.date.year;
    const m = String(val.date.month).padStart(2,"0");
    const d = String(val.date.day).padStart(2,"0");
    return `${d}/${m}/${y}`;
  }

  return "-";
};

function companyBlock(v) {
  const nome = v.nome_empresa || `Empresa #${v.id_empresa}`;
  const logo = v.logo_url ? `<img src="${v.logo_url}" alt="${nome}" style="width:40px;height:40px;border-radius:8px;object-fit:cover;margin-right:10px;">` : "";
  return `
    <div style="display:flex;align-items:center;gap:10px;">
      ${logo}
      <div class="job-company">${nome}</div>
    </div>
  `;
}


function cardVaga(v) {
  const el = document.createElement("article");
  el.className = "job-card";
  el.innerHTML = `
    <div class="job-card-header">
      <div>
        <h3 class="job-title">${v.titulo}</h3>
        ${companyBlock(v)}
      </div>
      <div class="job-salary">${fmtMoeda(v.salario)}</div>
    </div>

    <div class="job-meta">
      <span><strong>Status:</strong> ${v.status}</span>
      <span><strong>Modalidade:</strong> ${v.modalidade}</span>
      <span><strong>Publicação:</strong> ${fmtData(v.data_publicacao)}</span>
      ${v.data_validade ? `<span><strong>Validade:</strong> ${fmtData(v.data_validade)}</span>` : ""}
    </div>

    <p class="job-description">${(v.descricao || "").slice(0, 220)}</p>

    <div class="job-footer">
      <span class="job-date">ID: ${v.id_vaga}</span>
      <a class="btn btn-outline btn-small" href="detalhes-vaga.html?id=${v.id_vaga}">Ver detalhes</a>
    </div>
  `;
  return el;
}


async function carregarVagas() {
  grid.innerHTML = "<p>Carregando...</p>";
  try {
    const vagas = await api.listarVagas();

    const status = document.getElementById("filtroStatus")?.value || "";
    const modalidade = document.getElementById("filtroModalidade")?.value || "";
    const empresaId = document.getElementById("filtroEmpresa")?.value || "";

    const filtradas = vagas.filter(v => {
      if (status && v.status !== status) return false;
      if (modalidade && v.modalidade !== modalidade) return false;
      if (empresaId && String(v.id_empresa) !== String(empresaId)) return false;
      return true;
    });

    if (!filtradas.length) {
      grid.innerHTML = "<p>Nenhuma vaga encontrada.</p>";
      return;
    }

    grid.innerHTML = "";
    filtradas.forEach(v => grid.appendChild(cardVaga(v)));
  } catch (e) {
    console.error(e);
    grid.innerHTML = "<p>Erro ao carregar vagas.</p>";
  }
}

if (form) {
  form.addEventListener("submit", (e) => { e.preventDefault(); carregarVagas(); });
  form.querySelectorAll("select").forEach(sel =>
    sel.addEventListener("change", carregarVagas)
  );
}

carregarVagas();

(function(){
  try{
    const u = JSON.parse(localStorage.getItem("usuario") || "null");
    const isEmpresa = (u?.tipo || u?.perfil || u?.role || "").toLowerCase() === "empresa";
    if (isEmpresa) {
      document.querySelectorAll('[data-apply], .btn-candidatar, button[data-apply]')
        .forEach(el => el.remove());   
      const linkCandidaturas = document.getElementById("minhas-candidaturas");
      if (linkCandidaturas) linkCandidaturas.remove();
    }
  }catch{}
})();
