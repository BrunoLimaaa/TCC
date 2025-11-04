// ================== GERENCIAMENTO DE CORES ==================
const colorButtons = document.querySelectorAll('[data-color]');
const sidebar = document.querySelector('.sidebar');
const sairBtn = document.querySelector('.logout-btn');

// Mapeamento da cor base para a tonalidade da sidebar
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

// Aplica tema similar ao inicioceo, mas destaque em CONFIGURAÇÕES
function applyThemeColor() {
  const original = (localStorage.getItem('themeColor') || '#6a8a74').toLowerCase();
  const cardColor = cardMap[original] || original;
  const sidebarColor = cardColor;
  const accessBtnColor = original;

  const nav = document.querySelector('.sidebar');
  if (nav) {
    nav.style.setProperty('background-color', sidebarColor, 'important');

    // Destaque será o botão "CONFIGURAÇÕES" (ou similar)
    const destaque = Array.from(nav.querySelectorAll('a, button')).find(a =>
      a.textContent && a.textContent.trim().toUpperCase().includes('CONFIGURA')
    );
    const sairBtnLocal = nav.querySelector('.logout-btn');

    Array.from(nav.querySelectorAll('a, button')).forEach(a => {
      if (a === destaque) return;
      if (a.classList && a.classList.contains('logout-btn')) return;
      a.style.setProperty('background-color', sidebarColor, 'important');
      // forçar texto legível: usa preto por padrão; se sidebarColor for escuro, manter branco
      a.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
      a.style.fontWeight = '400';
    });

    // destaque e botão sair usam mesma cor do botão "ACESSAR" (accessBtnColor)
    const highlightColor = accessBtnColor || '#a9b6af';
    const highlightText = isDark(highlightColor) ? '#fff' : '#000';

    if (destaque) {
      destaque.style.setProperty('background-color', highlightColor, 'important');
      destaque.style.setProperty('color', highlightText, 'important');
      destaque.style.setProperty('font-weight', '600', 'important');

      // escurece levemente a área do ícone interno para contraste
      const iconInside = destaque.querySelector('i, svg, .fa, .icon, span');
      if (iconInside) {
        const darker = darken(highlightColor, 12);
        const wrapper = iconInside.closest('span') || iconInside.parentElement || iconInside;
        wrapper.style.setProperty('background-color', darker, 'important');
        wrapper.style.setProperty('color', isDark(darker) ? '#fff' : '#000', 'important');
      }
    }

    if (sairBtnLocal) {
      sairBtnLocal.style.setProperty('background-color', highlightColor, 'important');
      sairBtnLocal.style.setProperty('color', highlightText, 'important');
      sairBtnLocal.style.setProperty('font-weight', '600', 'important');
    }
  }

  // Aplica cor nos cards / blocos principais (exceto dentro da sidebar)
  const targets = document.querySelectorAll('.rounded-xl, .card, .card-text-center, .card-container');
  targets.forEach(el => {
    if (el.closest && el.closest('.sidebar')) return;
    el.style.setProperty('background-color', cardColor, 'important');
    el.style.color = isDark(cardColor) ? '#ffffff' : '#000000';
  });

  // Botões "ACESSAR" fora da sidebar
  Array.from(document.querySelectorAll('button, a')).forEach(btn => {
    if (!btn.textContent) return;
    if (btn.closest && btn.closest('.sidebar')) return;
    if (btn.textContent.trim().toUpperCase().includes('ACESSAR')) {
      btn.style.setProperty('background-color', accessBtnColor, 'important');
      btn.style.color = isDark(accessBtnColor) ? '#ffffff' : '#000000';
      btn.style.fontWeight = '600';
    }
  });
}

// Click nos botões de cor
colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const hexColor = button.dataset.color;
    localStorage.setItem('themeColor', hexColor);
    applyThemeColor();
  });
});

// Atualiza quando outra aba altera o tema
window.addEventListener('storage', (e) => {
  if (e.key === 'themeColor') applyThemeColor();
});

// ================== MOSTRAR USUÁRIO LOGADO ==================
async function showLoggedUser() {
  const API_BASE = "http://localhost:4000";
  const token = localStorage.getItem('token');
  const nameEl = document.getElementById('userName');
  const roleEl = document.getElementById('userRole');

  if (!nameEl) return;

  if (!token) {
    nameEl.textContent = "Visitante";
    if (roleEl) roleEl.textContent = "Sem cargo";
    setTimeout(() => (window.location.href = "index.html"), 1500);
    return;
  }

  const payload = parseJwt(token);
  if (!payload || !payload.id) {
    localStorage.removeItem("token");
    window.location.href = "index.html";
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/usuario/${payload.id}`);
    if (!res.ok) {
      localStorage.removeItem("token");
      window.location.href = "index.html";
      return;
    }
    const user = await res.json();
    if (user.nome) nameEl.textContent = user.nome;
    if (user.cargo && roleEl) roleEl.textContent = user.cargo;
  } catch (err) {
    console.error("❌ Erro ao conectar ao servidor:", err);
  }
}

// Decodificar token JWT
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(decodeURIComponent(atob(base64).split('').map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2)).join('')));
  } catch {
    return null;
  }
}

// ================== EXECUÇÃO AO CARREGAR ==================
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  const saved = localStorage.getItem('themeColor') || '#6a8a74';
  applyThemeColor(saved);
  showLoggedUser();

  // bind logout se existir
  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', () => {
    localStorage.removeItem('token');
    window.location.href = 'index.html';
  });
});

// ====== Protege a página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
  }
}
