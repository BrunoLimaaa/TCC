// --- Redirecionamento de páginas ---
function redirect(url) {
  window.location.href = url;
}

// --- Modal (Adicionar Conta) ---
const modal = document.getElementById("addAccountModal");
document.getElementById("addAccountBtn").addEventListener("click", () => modal.classList.remove("hidden"));
document.getElementById("cancelBtn").addEventListener("click", () => modal.classList.add("hidden"));

// --- Criar conta ---
document.getElementById("addAccountForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value.trim();
  const confirmacao_senha = document.getElementById("confirmacao_senha").value.trim();
  const cargo = document.getElementById("cargo").value;

  // --- Verificações de preenchimento ---
  if (!nome || !email || !senha || !confirmacao_senha || !cargo) {
    alert("⚠️ Preencha todos os campos!");
    return;
  }

  // --- Verifica se as senhas coincidem ---
  if (senha !== confirmacao_senha) {
    alert("⚠️ As senhas não coincidem!");
    return;
  }

  // --- Validação: nome só pode conter letras e espaços ---
  const nomeRegex = /^[A-Za-zÀ-ÿ\s]+$/;
  if (!nomeRegex.test(nome)) {
    alert("⚠️ O nome deve conter apenas letras e espaços (sem números ou símbolos).");
    return;
  }

  // --- Validação: e-mail deve terminar com .com ou .com.br ---
  const emailRegex = /^[^@]+@[A-Za-z0-9.-]+\.(com|com\.br)$/i;
  if (!emailRegex.test(email)) {
    alert("⚠️ O e-mail deve ser válido e terminar com .com ou .com.br (ex: exemplo@gmail.com)");
    return;
  }

  // --- Envia para o servidor ---
  try {
    const res = await fetch("http://localhost:4000/admin/adicionar-conta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha, confirmacao_senha, cargo })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.erro || "Erro ao criar conta.");
      return;
    }

    alert(data.mensagem || "✅ Conta criada com sucesso!");
    e.target.reset();
    modal.classList.add("hidden");
    await carregarContas(); // Atualiza a lista
  } catch (err) {
    console.error(err);
    alert("❌ Erro ao conectar com o servidor.");
  }
});


// --- Carregar lista de contas ---
async function carregarContas() {
  const lista = document.getElementById("accountsList");
  lista.innerHTML = "";

  try {
    const res = await fetch("http://localhost:4000/listar-usuarios");
    const contas = await res.json();

    // 🔹 Salva lista no localStorage para o outro painel
    localStorage.setItem("usuariosGerenciamento", JSON.stringify(contas));

    contas.forEach(u => {
      const li = document.createElement("li");
      li.className = "account-item flex items-center space-x-2 bg-white rounded p-2 shadow cursor-pointer hover:bg-gray-100 transition";
      li.innerHTML = `
        <img src="${u.foto || 'https://placehold.co/24x24/png?text=U'}" alt="User" class="rounded-full w-8 h-8">
        <div>
          <p class="text-green-900 font-semibold">${u.nome}</p>
          <p class="text-gray-400 text-xs">${u.cargo || "Funcionário"}</p>
        </div>
      `;
      li.addEventListener("click", () => mostrarUsuario(u.id));
      lista.appendChild(li);
    });
  } catch (err) {
    console.error("Erro ao carregar contas:", err);
    alert("Erro ao carregar a lista de contas.");
  }
}

// --- Mostrar detalhes do usuário selecionado ---
async function mostrarUsuario(id) {
  try {
    const res = await fetch(`http://localhost:4000/usuario/${id}`);
    const user = await res.json();

    if (!res.ok) {
      alert(user.erro || "Usuário não encontrado.");
      return;
    }

    const title = document.getElementById("userDetails");
    const info = document.getElementById("userInfo");
    title.classList.add("hidden");
    info.classList.remove("hidden");

    document.getElementById("userPhoto").src = user.foto || "https://placehold.co/100x100/png?text=User";
    document.getElementById("userName").textContent = user.nome;
    document.getElementById("userCargo").textContent = user.cargo || "Funcionário";
    document.getElementById("userObs").value = user.observacao || "";

    document.getElementById("saveObsBtn").onclick = async () => {
      const obs = document.getElementById("userObs").value.trim();

      try {
        const r = await fetch(`http://localhost:4000/usuario/${id}/observacao`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ observacao: obs })
        });
        const data = await r.json();
        if (!r.ok) {
          alert(data.erro || "Erro ao salvar observação.");
          return;
        }
        alert("✅ Observação salva com sucesso!");
      } catch (err) {
        console.error("Erro ao salvar observação:", err);
        alert("Erro ao salvar observação no servidor.");
      }
    };
  } catch (err) {
    console.error("Erro ao buscar usuário:", err);
    alert("Erro ao buscar dados do usuário.");
  }
}

// --- Inicializar ---
window.addEventListener("DOMContentLoaded", carregarContas);



function applyThemeColor() {
  const original = (localStorage.getItem('themeColor') || '#dbe6d5').toLowerCase();

  const cardMap = {
    '#fce442': '#FFF6B3',
    '#1c5c8c': '#AEB4F5',
    '#d4534e': '#E8BAB9',
    '#e6eddf': '#e6eddf',
    '#6a8a74': '#b7c6bb'
  };

  function isDark(hex) {
    const h = (hex || '').replace('#','');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const r = parseInt(full.slice(0,2) || 'db', 16);
    const g = parseInt(full.slice(2,4) || 'e6', 16);
    const b = parseInt(full.slice(4,6) || 'd5', 16);
    const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
    return luminance < 0.6;
  }

  function darken(hex, pct) {
    try {
      let h = (hex || '#000').replace('#','');
      if (h.length === 3) h = h.split('').map(c=>c+c).join('');
      const r = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(0,2),16) * (1 - pct/100))));
      const g = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(2,4),16) * (1 - pct/100))));
      const b = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(4,6),16) * (1 - pct/100))));
      return '#' + [r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');
    } catch(e) { return hex; }
  }

  const cardColor = cardMap[original] || original;
  const sidebarColor = cardColor;
  const accessBtnColor = original;

  const nav = document.querySelector('.sidebar') || document.querySelector('nav.sidebar');
  if (!nav) return;

  nav.style.setProperty('background-color', sidebarColor, 'important');

  // Destaque será o botão "CONFIGURAÇÕES"
  const destaque = Array.from(nav.querySelectorAll('a, button')).find(a =>
    a.textContent && a.textContent.trim().toUpperCase().includes('GERENCIAMENTO DE CONTA')
  );
  const logoutBtn = nav.querySelector('.logout-btn') || nav.querySelector('.logout') || document.querySelector('.logout-btn');

  Array.from(nav.querySelectorAll('a, button')).forEach(a => {
    if (a === destaque) return;
    if (a === logoutBtn) return;
    a.style.setProperty('background-color', sidebarColor, 'important');
    a.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
    a.style.setProperty('font-weight', '400', 'important');
  });

  const highlightColor = accessBtnColor || '#a9b6af';
  const highlightText = isDark(highlightColor) ? '#fff' : '#000';

  if (destaque) {
    destaque.style.setProperty('background-color', highlightColor, 'important');
    destaque.style.setProperty('color', highlightText, 'important');
    destaque.style.setProperty('font-weight', '600', 'important');

    const iconInside = destaque.querySelector('i, svg, .fa, .icon, span');
    if (iconInside) {
      const darker = darken(highlightColor, 12);
      const wrapper = iconInside.closest('span') || iconInside.parentElement || iconInside;
      wrapper.style.setProperty('background-color', darker, 'important');
      wrapper.style.setProperty('color', isDark(darker) ? '#fff' : '#000', 'important');
    }
  }

  if (logoutBtn) {
    logoutBtn.style.setProperty('background-color', highlightColor, 'important');
    logoutBtn.style.setProperty('color', highlightText, 'important');
    logoutBtn.style.setProperty('font-weight', '600', 'important');
  }

  // Botões "ACESSAR" fora da sidebar
  Array.from(document.querySelectorAll('button, a')).forEach(btn => {
    if (!btn.textContent) return;
    if (btn.closest && btn.closest('.sidebar')) return;
    if (btn.textContent.trim().toUpperCase().includes('ACESSAR')) {
      btn.style.setProperty('background-color', accessBtnColor, 'important');
      btn.style.setProperty('color', isDark(accessBtnColor) ? '#ffffff' : '#000000', 'important');
      btn.style.setProperty('font-weight', '600', 'important');
    }
  });
}
// ====== Função de logout ======
// REMOVIDA: a função logout() foi movida para o HTML para evitar duplicação.

// ====== Protege a página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
  }
}

// Executa ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  applyThemeColor();
  // showLoggedUser pode ser chamado se definido em outro arquivo
  if (typeof showLoggedUser === 'function') {
    try { showLoggedUser(); } catch (e) { console.warn('showLoggedUser erro:', e); }
  }

  // NOTA: listener de logout foi movido para o HTML — não adicionar aqui
});
