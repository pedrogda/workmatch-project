// public/js/gerenciar-vagas.js
;(function () {
  const $  = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const grid          = $("#listaVagasEmpresa");
  const emptyMsg      = $("#emp-empty");

  const modalVagaBk   = $("#modalNovaVaga");
  const tituloModal   = $("#tituloModalVaga");
  const btnNovaVaga   = $("#btnNovaVaga");
  const btnSalvarVaga = $("#salvarVaga");
  const btnCancelar   = $("#cancelar");
  const btnFechar     = $("#fecharModal");

  const campoTitulo    = $("#titulo");
  const campoDesc      = $("#descricao");
  const campoModalidade= $("#modalidade");
  const campoStatus    = $("#status");
  const campoSalario   = $("#salario");
  const campoValidade  = $("#validade");

  const modalCandBk        = $("#modalCandidatos");
  const tituloModalCand    = $("#tituloModalCandidatos");
  const listaCandidatosDiv = $("#listaCandidatos");
  const btnFecharCand      = $("#fecharCandidatos");
  const btnFecharCand2     = $("#fecharCandidatosFooter");

  let usuario = null;
  let vagasEmpresa = [];
  let candidaturas = [];
  let editandoId = null; // null = criando, number = editando
  let vagaAtivaId = null; // ID da vaga cujo modal de candidatos está aberto

  function toast(msg) {
    const box = document.createElement("div");
    box.textContent = msg;
    Object.assign(box.style, {
      position:"fixed", bottom:"20px", right:"20px",
      padding:"10px 14px", borderRadius:"10px",
      color:"#fff", background:"#2563eb",
      boxShadow:"0 6px 18px rgba(0,0,0,.15)", zIndex:9999,
      fontSize:"14px"
    });
    document.body.appendChild(box);
    setTimeout(()=>box.remove(),2300);
  }

  function getUsuario() {
    try {
      return JSON.parse(localStorage.getItem("usuario") || "null");
    } catch {
      return null;
    }
  }

  function isLogged() {
    return !!localStorage.getItem("token") && !!localStorage.getItem("usuario");
  }

  function enforceEmpresa() {
    if (!isLogged()) {
      alert("Faça login como empresa para acessar esta página.");
      location.href = "auth.html";
      throw new Error("not-authenticated");
    }
    const u = getUsuario();
    if (!u || String(u.tipo || u.perfil || u.role).toLowerCase() !== "empresa") {
      alert("Apenas empresas podem acessar esta área.");
      location.href = "index.html";
      throw new Error("not-empresa");
    }
    if (!u.id_empresa) {
      console.warn("Usuário empresa sem id_empresa no localStorage. Vagas serão exibidas, mas não filtradas.");
    }
    return u;
  }

  function formatCurrency(v) {
    const n = Number(v || 0);
    return n > 0 ? n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }) : "A combinar";
  }

  function formatDate(d) {
    if (!d) return "";
    try {
      return new Date(d).toLocaleDateString("pt-BR");
    } catch {
      return d;
    }
  }

  async function carregar() {
    usuario = enforceEmpresa();

    try {
      const todasVagas = await api.listarVagas();
      vagasEmpresa = (todasVagas || []).filter(v =>
        usuario.id_empresa ? v.id_empresa === usuario.id_empresa : true
      );
    } catch (err) {
      console.error("Erro ao listar vagas:", err);
      toast("Erro ao carregar vagas.");
      vagasEmpresa = [];
    }

    try {
      candidaturas = await api.listarCandidaturas();
    } catch (err) {
      console.warn("Não foi possível listar candidaturas (talvez endpoint não exista):", err);
      candidaturas = [];
    }

    renderVagas();
  }

 function contarCandidatos(id_vaga) {
  return candidaturas.filter(c => {
    const status = String(c.status || "").toLowerCase();
    return c.id_vaga === id_vaga && status !== "rejeitada" && status !== "recusado";
  }).length;
}


  function renderVagas() {
    if (!vagasEmpresa.length) {
      grid.innerHTML = "";
      emptyMsg.style.display = "block";
      return;
    }
    emptyMsg.style.display = "none";

    grid.innerHTML = vagasEmpresa.map(v => {
      const qtd = contarCandidatos(v.id_vaga);
      const status = String(v.status || "").toLowerCase();
      const modalidade = v.modalidade || "";
      return `
        <article class="card" data-id="${v.id_vaga}">
          <div class="card-header">
            <div>
              <h3 class="card-title">${v.titulo || "Vaga"}</h3>
              <div class="card-meta">
                <span class="badge ${status === "aberta" ? "badge-status-aberta" : "badge-status-fechada"}">
                  ${status === "fechada" ? "Fechada" : "Aberta"}
                </span>
                ${modalidade ? `<span class="badge badge-modalidade">${modalidade}</span>` : ""}
              </div>
            </div>
            <div class="salary">${formatCurrency(v.salario)}</div>
          </div>

          <p class="card-desc">
            ${(v.descricao || "").length > 180
              ? (v.descricao || "").slice(0, 180) + "..."
              : (v.descricao || "")}
          </p>

          <div class="card-footer-top">
            <span>${qtd} candidato(s)</span>
            <span>${v.data_validade ? "Válida até " + formatDate(v.data_validade) : ""}</span>
          </div>

          <div class="card-footer">
            <button class="btn btn-outline" data-acao="candidatos" data-id="${v.id_vaga}" ${qtd === 0 ? "disabled" : ""}>
              Ver candidatos
            </button>
            <button class="btn btn-outline" data-acao="editar" data-id="${v.id_vaga}">
              Editar
            </button>
            <button class="btn btn-outline" data-acao="excluir" data-id="${v.id_vaga}">
              Excluir
            </button>
          </div>
        </article>
      `;
    }).join("");
  }

  // --- Modal Vaga (criar/editar) ---
  function abrirModalVaga(modo, vaga) {
    modalVagaBk.style.display = "flex";
    if (modo === "editar" && vaga) {
      editandoId = vaga.id_vaga;
      tituloModal.textContent = "Editar vaga";

      campoTitulo.value     = vaga.titulo || "";
      campoDesc.value       = vaga.descricao || "";
      campoModalidade.value = (vaga.modalidade || "").toLowerCase() || "presencial";
      campoStatus.value     = (vaga.status || "").toLowerCase() || "aberta";
      campoSalario.value    = vaga.salario || "";
      campoValidade.value   = vaga.data_validade || "";
    } else {
      editandoId = null;
      tituloModal.textContent = "Criar nova vaga";

      campoTitulo.value     = "";
      campoDesc.value       = "";
      campoModalidade.value = "presencial";
      campoStatus.value     = "aberta";
      campoSalario.value    = "";
      campoValidade.value   = "";
    }
  }

  function fecharModalVaga() {
    modalVagaBk.style.display = "none";
  }

  async function salvarVaga() {
    const payload = {
      titulo:      campoTitulo.value.trim(),
      descricao:   campoDesc.value.trim(),
      modalidade:  campoModalidade.value,
      status:      campoStatus.value,
      salario:     campoSalario.value ? Number(campoSalario.value) : null,
      data_validade: campoValidade.value || null,
      id_empresa:  usuario.id_empresa
    };

    if (!payload.titulo || !payload.descricao) {
      alert("Preencha título e descrição.");
      return;
    }

    try {
      if (editandoId) {
        await api.atualizarVaga(editandoId, payload);
        toast("Vaga atualizada.");
      } else {
        await api.criarVaga(payload);
        toast("Vaga criada.");
      }
      fecharModalVaga();
      await carregar();
    } catch (err) {
      console.error("Erro ao salvar vaga:", err);
      alert("Erro ao salvar vaga: " + err.message);
    }
  }

  async function excluirVaga(id) {
    if (!confirm("Tem certeza que deseja excluir esta vaga?")) return;
    try {
      await api.removerVaga(id);
      toast("Vaga excluída.");
      await carregar();
    } catch (err) {
      console.error("Erro ao excluir vaga:", err);
      alert("Erro ao excluir vaga: " + err.message);
    }
  }

  // -------- NOVO: atualizar status da candidatura (Aceitar / Recusar) --------
 async function atualizarStatusCandidatura(idCandidatura, novoStatus) {
  try {
    await api.atualizarStatusCandidatura(idCandidatura, { status: novoStatus });

    // Se for REJEITADA, removemos do array de candidaturas
    if (novoStatus === "rejeitada" || novoStatus === "recusado") {
      candidaturas = candidaturas.filter(c => {
        const id = c.id_candidatura ?? c.id ?? c.idCandidatura;
        return id !== idCandidatura;
      });
    } else {
      // se quiser manter aprovados no array com status atualizado
      candidaturas = candidaturas.map(c => {
        const id = c.id_candidatura ?? c.id ?? c.idCandidatura;
        if (id === idCandidatura) {
          return { ...c, status: novoStatus };
        }
        return c;
      });
    }

    toast(`Status atualizado para "${novoStatus}".`);

    // recarrega a lista no modal (já sem o rejeitado)
    if (vagaAtivaId) {
      await verCandidatosDaVaga(vagaAtivaId);
    }

    // atualiza contagem no card da vaga
    renderVagas();
  } catch (err) {
    console.error("Erro ao atualizar status da candidatura:", err);
    alert("Erro ao atualizar status da candidatura: " + err.message);
  }
}

  // ---------------------------------------------------------------------------

  // --- Modal Candidatos ---
  function abrirModalCandidatos() {
    modalCandBk.style.display = "flex";
  }
  function fecharModalCandidatos() {
    modalCandBk.style.display = "none";
  }

  async function verCandidatosDaVaga(id_vaga) {
  vagaAtivaId = id_vaga;
  const vaga = vagasEmpresa.find(v => v.id_vaga === id_vaga);
  tituloModalCand.textContent = `Candidatos – ${vaga?.titulo || "Vaga"}`;

  const candVaga = candidaturas.filter(c => {
    const status = String(c.status || "").toLowerCase();
    return c.id_vaga === id_vaga && status !== "rejeitada" && status !== "recusado";
  });

  if (!candVaga.length) {
    listaCandidatosDiv.innerHTML = `<p class="empty">Nenhum candidato para esta vaga ainda.</p>`;
    abrirModalCandidatos();
    return;
  }

  // ...resto da função igual



    listaCandidatosDiv.innerHTML = `<p class="empty">Carregando candidatos...</p>`;
    abrirModalCandidatos();

    try {
      const detalhes = await Promise.all(
        candVaga.map(async (c) => {
          let estudante = null;
          let curriculo = null;
          let usuarioEstudante = null; // usuário do estudante (tem o e-mail)

          try {
            estudante = await api.obterEstudante(c.id_estudante);
          } catch (e) {
            console.warn("Falha ao carregar estudante", c.id_estudante, e);
          }

          try {
            curriculo = await api.obterCurriculoPorEstudante(c.id_estudante);
          } catch (e) {
            console.warn("Falha ao carregar currículo", c.id_estudante, e);
          }

          try {
            usuarioEstudante = await api.obterUsuarioPorEstudante(c.id_estudante);
          } catch (e) {
            console.warn("Falha ao carregar usuário (email)", c.id_estudante, e);
          }

          return { candidatura: c, estudante, curriculo, usuarioEstudante };
        })
      );

      if (!detalhes.length) {
        listaCandidatosDiv.innerHTML = `<p class="empty">Nenhum candidato encontrado.</p>`;
        return;
      }

      // helper genérico (usado pra extras do currículo)
      function renderCampos(obj, ignorar = []) {
        if (!obj) return [];

        const entries = Object.entries(obj).filter(([chave, valor]) =>
          valor != null &&
          valor !== "" &&
          !ignorar.includes(chave)
        );

        if (!entries.length) return [];

        return entries.map(([chave, valor]) => {
          const label = chave
            .replace(/_/g, " ")
            .replace(/\b\w/g, c => c.toUpperCase());

          const text = Array.isArray(valor) ? valor.join(", ") : valor;

          return `
            <div class="cand-row">
              <span class="cand-label">${label}:</span>
              <span>${text}</span>
            </div>
          `;
        });
      }

      listaCandidatosDiv.innerHTML = detalhes.map(d => {
        const e  = d.estudante || {};
        const cv = d.curriculo || {};
        const u  = d.usuarioEstudante || {};

       

        const idCandidatura = d.candidatura.id_candidatura
                           ?? d.candidatura.id
                           ?? d.candidatura.idCandidatura;
          const statusCandidatura = String(d.candidatura.status || "").toLowerCase();

  // só mostra botões se ainda não foi aprovada / rejeitada
  const mostrarBotoes =
    statusCandidatura !== "aprovada" &&
    statusCandidatura !== "aprovado" &&   // caso no backend esteja assim
    statusCandidatura !== "rejeitada" &&
    statusCandidatura !== "rejeitado";


        const linkPortfolio = cv.link_portfolio || "";
        const linkCurriculo = cv.link_curriculo
                           || cv.url_curriculo
                           || cv.arquivo_pdf
                           || cv.link_pdf
                           || "";

        const nomeEstudante  = e.nome || e.nome_estudante || "Estudante";
        const emailEstudante = u.email || "";

        const fotoEstudante =
          e.foto || e.url_foto || e.foto_url || e.imagem || e.avatar || e.foto_perfil || "";

        const iniciais = nomeEstudante
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map(p => p[0].toUpperCase())
          .join("");

        const blocoEstudante = `
          <div style="margin-bottom:12px;">
            <div class="cand-section-title">${nomeEstudante}</div>

            ${emailEstudante ? `
              <div class="cand-row">
                <span class="cand-label">E-mail:</span>
                <span>${emailEstudante}</span>
              </div>
            ` : ""}
          </div>
        `;

        // currículo em ordem fixa
        const curriculoRows = [];

        function linha(label, valor) {
          if (valor == null || valor === "") return "";
          return `
            <div class="cand-row">
              <span class="cand-label">${label}:</span>
              <span>${valor}</span>
            </div>
          `;
        }

        if (cv.instituicao) {
          curriculoRows.push(linha("Instituição", cv.instituicao));
        }
        if (cv.curso) {
          curriculoRows.push(linha("Curso", cv.curso));
        }
        if (cv.resumo_profissional || cv.resumo) {
          curriculoRows.push(
            linha("Resumo Profissional", cv.resumo_profissional || cv.resumo)
          );
        }
        if (cv.data_publicacao) {
          curriculoRows.push(linha("Data Publicação", cv.data_publicacao));
        }

        const extras = renderCampos(cv, [
          "id_curriculo",
          "id_estudante",
          "link_portfolio",
          "link_curriculo",
          "url_curriculo",
          "arquivo_pdf",
          "link_pdf",
          "instituicao",
          "curso",
          "resumo_profissional",
          "resumo",
          "data_publicacao"
        ]);

        curriculoRows.push(...extras);

        const blocoCurriculo = curriculoRows.length
          ? `
            <div style="margin-bottom:8px;">
              <div class="cand-section-title">Currículo</div>
              ${curriculoRows.join("")}
            </div>
          `
          : "";

        return `
          <div class="cand-card" style="display:flex; gap:12px; padding:14px;">

            <!-- FOTO / AVATAR -->
            <div style="
              width:56px; 
              height:56px; 
              border-radius:50%;
              background:#f1f5f9; 
              flex-shrink:0;
              overflow:hidden;
              display:flex;
              justify-content:center;
              align-items:center;
              font-weight:700;
              color:#475569;
              font-size:18px;
              text-transform:uppercase;
            ">
              ${
                fotoEstudante
                  ? `<img src="${fotoEstudante}" style="width:100%;height:100%;object-fit:cover;">`
                  : iniciais
              }
            </div>

            <!-- CONTEÚDO -->
            <div style="flex:1">

              ${blocoEstudante}
              ${blocoCurriculo}

              <div class="cand-actions">
  ${linkPortfolio ? `<a class="link-inline" href="${linkPortfolio}" target="_blank">Ver portfólio</a>` : ""}
  ${linkCurriculo ? `<a class="link-inline" href="${linkCurriculo}" target="_blank">Ver currículo</a>` : ""}

  ${
    mostrarBotoes && idCandidatura
      ? `
        <button class="btn btn-outline" data-acao-cand="aprovar" data-id-cand="${idCandidatura}">
          Aceitar candidato
        </button>
        <button class="btn btn-outline" data-acao-cand="reprovar" data-id-cand="${idCandidatura}">
          Recusar candidato
        </button>
      `
      : ""
  }
</div>

            </div>

          </div>
        `;
      }).join("");

    } catch (err) {
      console.error("Erro ao carregar detalhes dos candidatos:", err);
      listaCandidatosDiv.innerHTML = `<p class="empty">Erro ao carregar candidatos.</p>`;
    }
  }

  // --- Listeners ---
  btnNovaVaga?.addEventListener("click", () => abrirModalVaga("criar"));
  btnSalvarVaga?.addEventListener("click", salvarVaga);
  btnCancelar?.addEventListener("click", fecharModalVaga);
  btnFechar?.addEventListener("click", fecharModalVaga);

  btnFecharCand?.addEventListener("click", fecharModalCandidatos);
  btnFecharCand2?.addEventListener("click", fecharModalCandidatos);

    grid.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-acao]");
    if (!btn) return;
    const acao = btn.getAttribute("data-acao");
    const id   = Number(btn.getAttribute("data-id") || 0);
    if (!id) return;

    if (acao === "editar") {
      const vaga = vagasEmpresa.find(v => v.id_vaga === id);
      if (vaga) abrirModalVaga("editar", vaga);
    } else if (acao === "excluir") {
      excluirVaga(id);
    } else if (acao === "candidatos") {
      verCandidatosDaVaga(id);
    }
  });

  listaCandidatosDiv.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-acao-cand]");
    if (!btn) return;

    const acao   = btn.getAttribute("data-acao-cand");
    const idCand = Number(btn.getAttribute("data-id-cand"));

    if (!idCand) return;

    if (acao === "aprovar") {
      atualizarStatusCandidatura(idCand, "aprovada");
    } else if (acao === "reprovar") {
      atualizarStatusCandidatura(idCand, "rejeitada");
    }
  });

  // CHAMA O CARREGAR QUANDO A PÁGINA ESTIVER PRONTA
  document.addEventListener("DOMContentLoaded", carregar);
})();
