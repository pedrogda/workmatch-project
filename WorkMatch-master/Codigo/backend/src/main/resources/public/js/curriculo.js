
(function () {
  const toast = (msg, type="info") => {
    const box = document.createElement("div");
    box.textContent = msg;
    Object.assign(box.style, {
      position:"fixed", bottom:"20px", right:"20px",
      padding:"10px 14px", borderRadius:"10px",
      color:"#fff", background: type==="success"?"#16a34a":type==="error"?"#dc2626":"#2563eb",
      boxShadow:"0 6px 18px rgba(0,0,0,.12)", zIndex:9999
    });
    document.body.appendChild(box);
    setTimeout(()=>box.remove(),2000);
  };

  const $ = id => document.getElementById(id);
  const form = $("formCurriculo");
  const campos = {
    resume_profissional: $("resume_profissional"),
    link_portfolio: $("link_portfolio"),
    instituicao: $("instituicao"),
    curso: $("curso")
  };

  function getUser() {
    try { return JSON.parse(localStorage.getItem("usuario")); } catch { return null; }
  }
  function isLogged() {
    return !!localStorage.getItem("token") && !!localStorage.getItem("usuario");
  }
  function enforceLogged() {
    if (!isLogged()) {
      toast("Faça login para acessar o currículo.","error");
      setTimeout(()=>location.href="auth.html",600);
      throw new Error("not-authenticated");
    }
    return getUser();
  }

  let usuario = null;
  let curriculoAtual = null;

  async function carregar() {
    usuario = enforceLogged();
    if (usuario.tipo !== "estudante") {
      toast("Apenas estudantes possuem currículo.","error");
      setTimeout(()=>location.href="editar-perfil.html",700);
      return;
    }

    try {
      const data = await api.obterCurriculoPorEstudante(usuario.id_estudante);
      preencherCampos(data);
      curriculoAtual = data;
    } catch (e1) {
      console.warn("Alias falhou, tentando /estudantes/:id/curriculo", e1);
      try {
        const data2 = await api.request(`/estudantes/${usuario.id_estudante}/curriculo`, { method:"GET" });
        preencherCampos(data2);
        curriculoAtual = data2;
      } catch {
        toast("Nenhum currículo encontrado — crie um novo.","info");
        curriculoAtual = { id_estudante: usuario.id_estudante };
      }
    }
  }

  function preencherCampos(data) {
    try {
      
      const resume = String(data?.resume_profissional ?? data?.resume_profissional ?? "").trim();
      const link   = String(data?.link_portfolio ?? "");
      const inst   = String(data?.instituicao ?? "");
      const curso  = String(data?.curso ?? "");

      campos.resume_profissional.value = resume;
      campos.link_portfolio.value = link;
      campos.instituicao.value = inst;
      campos.curso.value = curso;
    } catch (e) {
      console.error("Erro ao preencher campos:", e, data);
    }
  }

  form.addEventListener("submit", async e => {
    e.preventDefault();

    const obj = {
      id_estudante: usuario.id_estudante,
      resume_profissional: campos.resume_profissional.value.trim(),
      link_portfolio: campos.link_portfolio.value.trim(),
      instituicao: campos.instituicao.value.trim(),
      curso: campos.curso.value.trim(),
    };

    try {
      if (curriculoAtual?.id_curriculo) {
        await api.atualizarCurriculo(curriculoAtual.id_curriculo, obj);
      } else {
        await api.criarCurriculo(obj);
      }
      toast("Currículo salvo com sucesso!","success");
      setTimeout(()=>location.href="editar-perfil.html",800);
    } catch (err) {
      console.error(err);
      toast("Erro ao salvar currículo.","error");
    }
  });

  document.addEventListener("DOMContentLoaded", carregar);
})();
