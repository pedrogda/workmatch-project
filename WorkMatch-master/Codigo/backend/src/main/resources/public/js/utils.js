// js/utils.js


export function toast(msg, type = "info") {
  const box = document.createElement("div");
  box.className = `toast ${type}`;
  box.textContent = msg;

  Object.assign(box.style, {
    position: "fixed",
    bottom: "20px",
    right: "20px",
    background: type === "error" ? "#ef4444"
      : type === "success" ? "#22c55e"
      : "#2563eb",
    color: "white",
    padding: "10px 16px",
    borderRadius: "8px",
    fontWeight: "500",
    zIndex: 9999,
    boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
    opacity: "0",
    transition: "opacity 0.2s ease"
  });

  document.body.appendChild(box);
  setTimeout(() => (box.style.opacity = "1"), 50);
  setTimeout(() => {
    box.style.opacity = "0";
    setTimeout(() => box.remove(), 300);
  }, 2500);
}


export function obterUsuarioLogado() {
  try {
    return JSON.parse(localStorage.getItem("usuario"));
  } catch {
    return null;
  }
}

export function estaAutenticado() {
  return !!localStorage.getItem("token");
}

export function limparSessao() {
  localStorage.removeItem("token");
  localStorage.removeItem("usuario");
}

export function salvarSessao(token, usuario) {
  localStorage.setItem("token", token);
  localStorage.setItem("usuario", JSON.stringify(usuario));
}
