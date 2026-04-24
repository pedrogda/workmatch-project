// public/js/home.js
; (function () {
 const BASE_URL = window.location.origin;

  const $loading = document.getElementById("home-loading");
  const $error = document.getElementById("home-error");
  const $empty = document.getElementById("home-empty");
  const $grid = document.getElementById("home-featured");

  function escapeHTML(s) {
    return String(s ?? "").replace(/[&<>"']/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
  function formatCurrency(v) {
    const n = (typeof v === "number" && !isNaN(v)) ? v : 0;
    return n > 0 ? n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "A combinar";
  }
 function card(v) {
  const titulo     = v?.titulo || v?.nome || "Vaga";
  const empresa    = v?.nome_empresa || v?.empresa || "Empresa";
  const cidade     = v?.cidade || v?.local || "";
  const modalidade = v?.modalidade || v?.tipo || "";
  const salario    = v?.salario || v?.remuneracao || v?.bolsa || 0;
  const id         = v?.id || v?.id_vaga || v?.idVaga;

  const logo = v?.logo_url || v?.logo || "https://via.placeholder.com/60x60?text=%F0%9F%8F%A2";

  return `
    <article class="card">
      <div class="card-header">
        <img src="${escapeHTML(logo)}"
             alt="${escapeHTML(empresa)}"
             class="card-logo" />

        <div>
          <h3 class="card-title">${escapeHTML(titulo)}</h3>
          <div class="card-company">
            <span>${escapeHTML(empresa)}</span>
            ${cidade ? ` • <span>${escapeHTML(cidade)}</span>` : ""}
            ${modalidade ? ` • <span>${escapeHTML(modalidade)}</span>` : ""}
          </div>
        </div>
      </div>

      <div class="card-footer">
        <span class="salary">${formatCurrency(salario)}</span>

        <div style="display:flex; gap:12px; justify-content:flex-end; flex:1;">
          <a href="detalhe-vaga.html?id=${encodeURIComponent(id)}"
             class="btn btn-outline btn-small">
            Detalhes
          </a>
        </div>
      </div>
    </article>
  `;
}



  async function getJSON(url, opts = {}) {
    const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
    const ct = res.headers.get("content-type") || "";
    let data = null;
    if (ct.includes("application/json")) { try { data = await res.json(); } catch { } }
    if (!res.ok) throw new Error((data && (data.error || data.message)) || `Erro HTTP ${res.status}`);
    return data;
  }

  function normalizeVagas(result) {
    if (Array.isArray(result)) return result;
    if (result && Array.isArray(result.vagas)) return result.vagas;
    return [];
  }


  async function loadEmpresasDestaque() {
    const grid = document.getElementById("empresas-ativas");
    if (!grid) return;


    grid.innerHTML = `<div class="logo-pill"></div>`.repeat(6);

    try {
      let res = await fetch(`${BASE_URL}/empresas`);
      if (!res.ok) {

        res = await fetch(`${BASE_URL}/empresas/listar`);
      }
      if (!res.ok) throw new Error("Erro ao carregar empresas");
      const empresas = await res.json();

      grid.innerHTML = (empresas || [])
        .slice(0, 15)
        .map(e => {
          const nome = e.nome || e.razao_social || e.fantasia || "Empresa";
          const logo = e.logo_url || e.logo || "";
          return `
            <div class="logo-pill" title="${escapeHTML(nome)}">
              ${logo
              ? `<img src="${escapeHTML(logo)}" alt="${escapeHTML(nome)}" class="logo-img">`
              : (escapeHTML(nome.charAt(0).toUpperCase()))
            }
            </div>
          `;
        })
        .join("");
    } catch (err) {
      console.error("Falha ao carregar empresas:", err);
      grid.innerHTML = `<p style="color:#b00020">Não foi possível carregar as empresas.</p>`;
    }
  }


  async function load() {
    try {
      $loading.style.display = "block";
      $error.style.display = "none";
      $empty.style.display = "none";
      $grid.innerHTML = "";

      let data;
      try {
        data = await getJSON(`${BASE_URL}/vagas`);
      } catch (e1) {
        try { data = await getJSON(`${BASE_URL}/vagas/listar`); }
        catch (e2) { throw e1; }
      }
      const vagas = normalizeVagas(data);

      if (!vagas.length) {
        $empty.style.display = "block";
      } else {
        const destaques = vagas.slice(0, 6);
        $grid.innerHTML = destaques.map(card).join("");
      }


      loadEmpresasDestaque();

   
     

    } catch (err) {
      $error.textContent = "Falha ao carregar vagas: " + err.message;
      $error.style.display = "block";
    } finally {
      $loading.style.display = "none";
    }
  }

  document.addEventListener("DOMContentLoaded", load);
})();
