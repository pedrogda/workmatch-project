(function () {
  const $ = (id) => document.getElementById(id);
  const qs = new URLSearchParams(location.search);
  const idVaga = qs.get("id");

  let vagaFechada = false; // 🔹 flag global

  // Navbar Entrar/Sair
  (function navbar() {
    const u = localStorage.getItem("usuario");
    const navAuth = $("navAuth");
    if (u && navAuth) {
      navAuth.textContent = "Sair";
      navAuth.href = "javascript:void(0)";
      navAuth.onclick = () => {
        localStorage.clear();
        location.href = "auth.html";
      };
    }
  })();

  if (!idVaga) {
    document.body.innerHTML =
      "<div style='padding:24px;font-family:Inter;'>ID da vaga inválido.</div>";
    return;
  }

  const tituloTop   = $("tituloTop"),
        empresaTop  = $("empresaTop"),
        logoEmpresa = $("logoEmpresa"),
        modalidade  = $("modalidade"),
        status      = $("status"),
        data        = $("data"),
        salario     = $("salario"),
        statusDot   = $("statusDot"),
        btn         = $("btnCandidatar"),
        msg         = $("msg"),
        descricao   = $("descricao");

  // utils
  const getUser = () => {
    try {
      return JSON.parse(localStorage.getItem("usuario"));
    } catch {
      return null;
    }
  };

  const setMsg = (t, color = "#64748b") => {
    if (!msg) return;
    msg.textContent = t;
    msg.style.color = color;
  };

  const formatDatePt = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return isNaN(d)
      ? ""
      : d.toLocaleDateString("pt-BR", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        });
  };

  const formatMoney = (v) =>
    !v || isNaN(v)
      ? "—"
      : Number(v).toLocaleString("pt-BR", {
          style: "currency",
          currency: "BRL",
          maximumFractionDigits: 0,
        });

  const getNomeEmpresa = (v) =>
    v.nome_empresa || v.empresa || v.nome || v.razao_social || "Empresa";

  function paintStatus(s) {
    const v = (s || "").toLowerCase();
    if (!statusDot) return;
    statusDot.classList.remove("ok", "bad");
    if (v.includes("abert")) statusDot.classList.add("ok");
    if (v.includes("fech")) statusDot.classList.add("bad");
  }

  async function carregarVaga() {
    try {
      const v = await api.obterVaga(idVaga);

      if (empresaTop) empresaTop.textContent = getNomeEmpresa(v);
      if (tituloTop) tituloTop.textContent = v.titulo || "Vaga";

      // logo da empresa
      if (logoEmpresa)
        logoEmpresa.src =
          v.logo_url || "https://via.placeholder.com/100x100?text=Logo";

      // descrição da vaga
      if (descricao) {
        const texto = (v.descricao || "").trim();
        descricao.textContent = texto || "Descrição não informada.";
      }

      // infos
      if (status) {
        status.textContent = v.status || "—";
        paintStatus(v.status);
      }

      if (modalidade) modalidade.textContent = v.modalidade || "—";
      if (data) data.textContent = formatDatePt(v.data_publicacao) || "—";
      if (salario) salario.textContent = formatMoney(v.salario);

      // 🔴 checa status REAL da vaga
      const statusStr = String(v.status || "").trim().toLowerCase();
      vagaFechada = statusStr === "fechada";

      if (vagaFechada) {
        if (btn) {
          btn.style.display = "none";      // esconde botão
          btn.disabled = true;             // double safe
        }
        setMsg("Esta vaga está fechada. Você não pode se candidatar.", "crimson");
      }

      const user = getUser();
      if (!user || user.tipo !== "estudante") {
        if (btn) btn.style.display = "none";
        // só troca msg se ainda não for mensagem de vaga fechada
        if (!vagaFechada) {
          setMsg("Entre como estudante para se candidatar.");
        }
      }
    } catch (e) {
      console.error(e);
      if (tituloTop) tituloTop.textContent = "Erro ao carregar vaga";
      setMsg("Não foi possível carregar os detalhes.", "crimson");
    }
  }

  async function candidatar() {
    const user = getUser();

    if (vagaFechada) {
      setMsg("Esta vaga está fechada. Você não pode se candidatar.", "crimson");
      return;
    }

    if (!user || user.tipo !== "estudante") {
      setMsg("Você precisa estar logado como estudante.", "crimson");
      return;
    }

    if (btn) {
      btn.disabled = true;
    }
    setMsg("Enviando candidatura...");

    try {
      await api.criarCandidatura({
        id_estudante: user.id_estudante,
        id_vaga: Number(idVaga),
      });
      setMsg("Candidatura enviada com sucesso!", "#047857");
    } catch (e) {
      console.error(e);
      setMsg(e.message || "Erro ao candidatar-se.", "crimson");
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  if (btn) {
    btn.addEventListener("click", candidatar);
  }
  document.addEventListener("DOMContentLoaded", carregarVaga);
})();
