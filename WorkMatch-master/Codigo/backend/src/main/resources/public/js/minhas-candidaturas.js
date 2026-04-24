// minhas-candidaturas.js
(function(){
  const $ = (id) => document.getElementById(id);

  const lista = $("candidaturasContainer");
  const msg = $("mensagemVazia");

  const getUser = () => { 
    try { return JSON.parse(localStorage.getItem("usuario")); } 
    catch { return null; } 
  };

  const formatDatePt = (iso) => {
    if (!iso) return "";
    const d = new Date(iso);
    return isNaN(d) ? "" : d.toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});
  };

  async function carregarCandidaturas(){
    const user = getUser();
    if (!user || user.tipo !== "estudante") {
      msg.textContent = "Entre como estudante para ver suas candidaturas.";
      msg.classList.remove("hidden");
      return;
    }

    try{
      const candidaturas = await api.listarCandidaturasPorEstudante(user.id_estudante);

      if (!candidaturas || candidaturas.length === 0) {
        msg.textContent = "Você ainda não possui candidaturas.";
        msg.classList.remove("hidden");
        lista.innerHTML = "";
        return;
      }

     
      msg.classList.add("hidden");
      lista.innerHTML = "";

      for (const c of candidaturas) {
        
        const vaga = c.vaga || {}; 

        const item = document.createElement("div");
        item.className = "card";

        item.innerHTML = `
          <div class="card-content">
            <h3>${vaga.titulo || "Vaga"}</h3>
            <p>Empresa: ${v.nome_empresa || vaga.razao_social || "—"}</p>
            <p>Data da candidatura: ${formatDatePt(c.data_candidatura)}</p>
            <p>Status: ${c.status || "—"}</p>
            <div class="acoes">
              <button class="btnDetalhes">Ver detalhes</button>
              <button class="btnCancelar">Cancelar candidatura</button>
            </div>
          </div>
        `;

        item.querySelector(".btnDetalhes").onclick = () => {
          location.href = `detalhe-vaga.html?id=${c.id_vaga}`;
        };

        item.querySelector(".btnCancelar").onclick = async () => {
          if (!confirm("Deseja cancelar esta candidatura?")) return;
          try{
            await api.removerCandidatura(c.id_candidatura);
            item.remove();
            if (lista.children.length === 0) {
              msg.textContent = "Você ainda não possui candidaturas.";
              msg.classList.remove("hidden");
            }
          }catch(e){
            console.error(e);
            alert(e.message || "Erro ao cancelar a candidatura.");
          }
        };

        lista.appendChild(item);
      }

    }catch(e){
      console.error(e);
      msg.textContent = "Erro ao carregar candidaturas.";
      msg.classList.remove("hidden");
      lista.innerHTML = "";
    }
  }

  document.addEventListener("DOMContentLoaded", carregarCandidaturas);
})();
