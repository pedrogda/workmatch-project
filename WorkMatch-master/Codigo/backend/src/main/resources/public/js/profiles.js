(function () {

  // Função para exibir mensagens de sucesso ou erro
  const toast = (msg, type = "info") => {
    const box = document.createElement("div");
    box.textContent = msg;
    Object.assign(box.style, {
      position: "fixed",
      bottom: "20px",
      right: "20px",
      padding: "10px 14px",
      borderRadius: "10px",
      color: "#fff",
      background: type === "success" ? "#16a34a" : type === "error" ? "#dc2626" : "#2563eb",
      boxShadow: "0 6px 18px rgba(0,0,0,.12)",
      zIndex: 9999
    });
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 2200);
  };

  const byId = (id) => document.getElementById(id);

  const avatar        = byId("avatar");
  const nomeTopo      = byId("nomeTopo");
  const emailTopo     = byId("emailTopo");
  const titulo        = byId("tituloPagina");
  const blocoEstudante = byId("blocoEstudante");
  const blocoEmpresa   = byId("blocoEmpresa");

  const e_nome = byId("e_nome");
  const e_foto = byId("e_foto");

  const em_nome       = byId("em_nome");
  const em_cnpj       = byId("em_cnpj");
  const em_descricao  = byId("em_descricao");
  const em_logo       = byId("em_logo");

  const btnVerCV = byId("btnVerCurriculo");

  function getUser() {
    try { return JSON.parse(localStorage.getItem("usuario")); } catch { return null; }
  }

  function isLogged() {
    return !!localStorage.getItem("token") && !!localStorage.getItem("usuario");
  }

  function enforceLogged() {
    if (!isLogged()) {
      toast("Faça login para editar seu perfil.", "error");
      setTimeout(() => location.href = "auth.html", 600);
      throw new Error("not-authenticated");
    }
    return getUser();
  }

  function setAvatarFromNameOrUrl(name, url) {
    if (url && url.trim()) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "avatar";
      img.onerror = () => { avatar.textContent = name ? name[0].toUpperCase() : "?"; };
      avatar.replaceWith(img);
      img.id = "avatar";
      return;
    }
    avatar.textContent = name ? name[0].toUpperCase() : "?";
  }

  function ensureCvModal() {
    let backdrop = document.getElementById("cvBackdrop");
    if (backdrop) return backdrop;

    const css = document.createElement("style");
    css.textContent = `
      .modal-backdrop {
        position: fixed; inset: 0; background: rgba(0,0,0,.45);
        display: none; align-items: center; justify-content: center; z-index: 9998;
      }
      .modal {
        width: min(920px, 92vw); max-height: 86vh; overflow: auto;
        background: #fff; border-radius: 14px; box-shadow: 0 18px 40px rgba(0,0,0,.2);
        padding: 20px; z-index: 9999;
      }
      .modal header { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
      .modal textarea {
        width: 100%; min-height: 260px;
        font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace;
        font-size: 13px; line-height: 1.4;
        border: 1px solid #e5e7eb; border-radius: 10px; padding: 12px; background: #f9fafb;
      }
      .btn { padding:10px 16px; border-radius:10px; cursor:pointer; border:1px solid transparent; font-weight:600; }
      .btn-primary { background:#2563eb; color:#fff; }
      .btn-outline { background:#fff; border-color:#e5e7eb; }
    `;
    document.head.appendChild(css);

    const tpl = document.createElement("div");
    tpl.className = "modal-backdrop";
    tpl.id = "cvBackdrop";
    tpl.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="cvTitle">
        <header>
          <h3 id="cvTitle" style="margin:0">Currículo (JSON)</h3>
          <button class="btn btn-outline" id="cvFechar">Fechar</button>
        </header>
        <p class="muted" style="margin-top:-4px">Edite seu currículo em JSON e clique em "Salvar currículo".</p>
        <textarea id="cvEditor" spellcheck="false" placeholder='{"id_estudante":123,"resumo":"..."}'></textarea>
        <div style="display:flex; gap:12px; justify-content:flex-end; margin-top:12px">
          <button class="btn btn-outline" id="cvCancelar">Cancelar</button>
          <button class="btn btn-primary" id="cvSalvar">Salvar currículo</button>
        </div>
      </div>
    `;
    document.body.appendChild(tpl);
    return tpl;
  }

  function getCvEls() {
    const backdrop = ensureCvModal();
    return {
      cvBackdrop: backdrop,
      cvEditor: document.getElementById("cvEditor"),
      cvSalvar: document.getElementById("cvSalvar"),
      cvCancelar: document.getElementById("cvCancelar"),
      cvFechar: document.getElementById("cvFechar"),
    };
  }

  function openModal() { ensureCvModal().style.display = "flex"; }
  function closeModal() { ensureCvModal().style.display = "none"; }

  (function initCvListeners() {
    const { cvCancelar, cvFechar } = getCvEls();
    cvCancelar?.addEventListener("click", closeModal);
    cvFechar?.addEventListener("click", closeModal);
  })();

  let usuario = null;
  let curriculoAtual = null;

  async function abrirEditorCurriculo() {
    if (!usuario?.id_estudante) {
      toast("Só estudantes possuem currículo aqui.", "error");
      return;
    }

    const { cvEditor } = getCvEls();
    let abriu = false;

    try {
      const data = await api.request(`/curriculos/por-estudante/${usuario.id_estudante}`, { method: "GET" });
      curriculoAtual = data;
      cvEditor.value = JSON.stringify(data, null, 2);
      abriu = true;
    } catch (e1) {
      console.warn("Alias falhou, tentando /estudantes/:id/curriculo", e1);
      try {
        const data2 = await api.request(`/estudantes/${usuario.id_estudante}/curriculo`, { method: "GET" });
        curriculoAtual = data2;
        cvEditor.value = JSON.stringify(data2, null, 2);
        abriu = true;
      } catch (e2) {
        console.warn("Nenhum currículo — abrindo modelo", e2);
        curriculoAtual = {
          id_estudante: usuario.id_estudante,
          resumo: "",
          competencias: [],
          experiencias: [],
          formacao: [],
          links: { linkedin: "", github: "", portfolio: "" }
        };
        cvEditor.value = JSON.stringify(curriculoAtual, null, 2);
        abriu = true;
      }
    } finally {
      if (abriu) openModal();
      else toast("Não foi possível abrir o currículo.", "error");
    }
  }

  async function salvarCurriculo() {
    const { cvEditor } = getCvEls();
    let obj;
    try { obj = JSON.parse(cvEditor.value); }
    catch { toast("JSON inválido.", "error"); return; }
    obj.id_estudante = usuario.id_estudante;

    try {
      if (obj.id_curriculo || curriculoAtual?.id_curriculo) {
        const id = obj.id_curriculo || curriculoAtual.id_curriculo;
        await api.request(`/curriculos/${id}`, { method: "PUT", body: obj });
      } else {
        const criado = await api.request(`/curriculos`, { method: "POST", body: obj });
        obj = criado;
      }
      curriculoAtual = obj;
      cvEditor.value = JSON.stringify(obj, null, 2);
      toast("Currículo salvo!", "success");
      closeModal();
    } catch (e) {
      console.error(e);
      toast("Erro ao salvar currículo.", "error");
    }
  }

  btnVerCV?.addEventListener("click", abrirEditorCurriculo);
  (function initCvSave() {
    const { cvSalvar } = getCvEls();
    cvSalvar?.addEventListener("click", salvarCurriculo);
  })();

  byId("e_cancelar")?.addEventListener("click", () => location.href = "index.html");
  byId("em_cancelar")?.addEventListener("click", () => location.href = "index.html");

  // ======================= CARREGAR PERFIL =========================
  async function carregar() {
    usuario = enforceLogged();
    emailTopo.textContent = usuario.email || "—";

    // -------- PERFIL ESTUDANTE --------
    if (usuario.tipo === "estudante") {
      titulo.textContent = "Editar perfil de estudante";
      blocoEstudante.style.display = "block";
      blocoEmpresa.style.display = "none";

      try {
        const data = await api.obterEstudante(usuario.id_estudante);
        e_nome.value = data?.nome_estudante || "";
        e_foto.value = data?.foto_url || "";
        nomeTopo.textContent = data?.nome_estudante || "(sem nome)";
        setAvatarFromNameOrUrl(data?.nome_estudante, data?.foto_url);
      } catch (err) {
        console.error(err);
        nomeTopo.textContent = "(Estudante)";
        setAvatarFromNameOrUrl("?", "");
      }

      byId("e_salvar")?.addEventListener("click", async () => {
        const fotoURL = e_foto.value.trim();

        if (fotoURL) {
          try {
            console.log("[DEBUG] Tentando baixar imagem:", fotoURL);

            const resp = await fetch("https://workmatch.onrender.com/auth/verificar-rosto", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ fotoUrl: fotoURL })
            });

            let data;
            try {
              data = await resp.json();
            } catch {
              throw new Error(`Backend retornou resposta inválida ou vazia (status ${resp.status})`);
            }

            if (!resp.ok) throw new Error(data.error || `Erro desconhecido do backend (status ${resp.status})`);

            if (!data.rostoDetectado) {
              toast("A imagem não contém um rosto humano.", "error");
              return;
            }
          } catch (err) {
            console.error("[ERRO] ao validar foto:", err);
            toast(`Erro ao validar a foto: ${err.message}`, "error");
            return;
          }
        }

        const payload = {
          nome_estudante: e_nome.value.trim(),
          foto_url: fotoURL || null
        };

        if (!payload.nome_estudante) {
          toast("Informe o nome.", "error");
          return;
        }

        try {
          await api.atualizarEstudante(usuario.id_estudante, payload);
          toast("Perfil atualizado!", "success");
          setTimeout(() => location.reload(), 400);
        } catch (e) {
          console.error("[ERRO] ao atualizar perfil:", e);
          toast("Erro ao atualizar perfil.", "error");
        }
      });

    // -------- PERFIL EMPRESA --------
    } else if (usuario.tipo === "empresa") {
      titulo.textContent = "Editar perfil da empresa";
      blocoEstudante.style.display = "none";
      blocoEmpresa.style.display = "block";

      try {
        const data = await api.obterEmpresa(usuario.id_empresa);
        em_nome.value      = data?.nome_empresa || "";
        em_cnpj.value      = data?.cnpj || "";
        em_descricao.value = data?.descricao || "";
        em_logo.value      = data?.logo_url || "";

        nomeTopo.textContent = data?.nome_empresa || "(Empresa)";
        setAvatarFromNameOrUrl(data?.nome_empresa, data?.logo_url);
      } catch (err) {
        console.error(err);
        nomeTopo.textContent = "(Empresa)";
        setAvatarFromNameOrUrl("?", "");
      }

      byId("em_salvar")?.addEventListener("click", async () => {
        const payload = {
          nome_empresa: em_nome.value.trim(),
          cnpj: em_cnpj.value.trim(),
          descricao: em_descricao.value.trim(),
          logo_url: em_logo.value.trim() || null
        };

        if (!payload.nome_empresa) {
          toast("Informe o nome da empresa.", "error");
          return;
        }

        try {
          await api.atualizarEmpresa(usuario.id_empresa, payload);
          toast("Perfil atualizado!", "success");
          setTimeout(() => location.reload(), 400);
        } catch (e) {
          console.error("[ERRO] ao atualizar perfil da empresa:", e);
          toast("Erro ao atualizar perfil da empresa.", "error");
        }
      });
    }
  }

  document.addEventListener("DOMContentLoaded", carregar);

})();
