// ====== Decodificar token JWT ======
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Erro ao decodificar JWT:', e);
    return null;
  }
}

// ====== Aplicar tema ======
function applyThemeColor() {
  const original = (localStorage.getItem('themeColor') || '#dbe6d5').toLowerCase();

  const cardMap = {
    '#fce442': '#FFF6B3',
    '#1c5c8c': '#AEB4F5',
    '#d4534e': '#E8BAB9',
    '#e6eddf': '#e6eddf'
  };

  const cardColor = cardMap[original] || original;
  const sidebarColor = cardColor;
  const accessBtnColor = original;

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

  const nav = document.querySelector('nav');
  if (nav) nav.style.setProperty('background-color', sidebarColor, 'important');

  // encontrar destaque INICIO (mantido)
  const destaque = Array.from(document.querySelectorAll('nav li, nav a, nav button')).find(li =>
    li.textContent && li.textContent.trim().toUpperCase().includes('INICIO')
  );

  // encontrar botão SAIR
  const sairBtn = Array.from(document.querySelectorAll('nav button, .logout-btn')).find(btn =>
    btn.textContent && btn.textContent.trim().toUpperCase().includes('SAIR')
  );

  const gerencBtn = Array.from(document.querySelectorAll('nav li, nav a, nav button')).find(li =>
    (li.textContent || '').toUpperCase().includes('GERENCIAMENTO') || (li.textContent || '').toUpperCase().includes('GERENCIAMENTO DE METAS') || (li.textContent || '').toUpperCase().includes('GERENCIAMENTO DE METAS E OKR')
  );

  // aplica cor padrão a todos exceto o destaque INICIO e o botão SAIR
  Array.from(document.querySelectorAll('nav li, nav a, nav button')).forEach(a => {
    if (a === destaque) return;
    if (a.classList && a.classList.contains('logout-btn')) return;
    a.style.setProperty('background-color', sidebarColor, 'important');
    a.style.setProperty('color', isDark(sidebarColor) ? '#000' : '#000', 'important');
    a.style.fontWeight = '400';
  });

  // aplica destaque apenas para INICIO
  const highlightColor = accessBtnColor || '#a9b6af';
  const highlightText = isDark(highlightColor) ? '#fff' : '#000';
  if (destaque) {
    destaque.style.setProperty('background-color', highlightColor, 'important');
    destaque.style.setProperty('color', highlightText, 'important');
    destaque.style.setProperty('font-weight', '600', 'important');

    const iconInside = destaque.querySelector('i, svg, .fa, .icon, .icone');
    if (iconInside) {
      const wrapper = iconInside.closest('span') || iconInside.parentElement;
      if (wrapper) {
        const darker = darken(highlightColor, 12);
        wrapper.style.setProperty('background-color', darker, 'important');
        wrapper.style.setProperty('color', isDark(darker) ? '#fff' : '#000', 'important');
      } else {
        iconInside.style.setProperty('background-color', highlightColor, 'important');
        iconInside.style.setProperty('color', highlightText, 'important');
      }
    }
  }

  // manter estilo do botão SAIR (se presente) como antes
  if (sairBtn) {
    sairBtn.style.setProperty('background-color', highlightColor, 'important');
    sairBtn.style.setProperty('color', highlightText, 'important');
    sairBtn.style.setProperty('font-weight', '600', 'important');
  }

  // ícone do GERENCIAMENTO recebe fundo igual ao sidebar
  if (gerencBtn) {
    const iconG = gerencBtn.querySelector('i, svg, .fa, .icon, .icone');
    if (iconG) {
      const wrapperG = iconG.closest('span') || iconG.parentElement;
      if (wrapperG) {
        wrapperG.style.setProperty('background-color', sidebarColor, 'important');
        wrapperG.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
      } else {
        iconG.style.setProperty('background-color', sidebarColor, 'important');
        iconG.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
      }
    }
  }

  const themedEls = document.querySelectorAll('main .rounded-xl, main .card-verde, main .card-upload, main .chart-box, main section');
  themedEls.forEach(el => {
    if (el.closest && el.closest('nav')) return;
    el.style.setProperty('background-color', cardColor, 'important');
    el.style.color = isDark(cardColor) ? '#ffffff' : '#000000';
  });

  Array.from(document.querySelectorAll('button, a')).forEach(btn => {
    if (!btn.textContent) return;
    if (btn.closest && btn.closest('nav')) return;
    if (btn.textContent.trim().toUpperCase().includes('ACESSAR')) {
      btn.style.setProperty('background-color', accessBtnColor, 'important');
      btn.style.color = isDark(accessBtnColor) ? '#ffffff' : '#000000';
      btn.style.fontWeight = '600';
    }
  });
}

// ====== Mostrar usuário logado ======
async function showLoggedUser() {
  const API_BASE = "http://localhost:4000";
  const token = localStorage.getItem('token');
  const nameEl = document.getElementById('userName');
  const roleEl = document.getElementById('userRole');

  if (!nameEl) return;
  if (!token) {
    nameEl.textContent = 'Visitante';
    if (roleEl) roleEl.textContent = 'Sem cargo';
    return;
  }

  const payload = parseJwt(token);
  if (!payload || !payload.id) {
    console.warn('Token inválido ou sem ID');
    localStorage.removeItem('token');
    window.location.href = 'index.html';
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/usuario/${payload.id}`);
    if (!res.ok) {
      console.warn('Falha ao buscar usuário:', res.status);
      localStorage.removeItem('token');
      window.location.href = 'index.html';
      return;
    }
    const user = await res.json();
    if (user && user.nome) nameEl.textContent = user.nome;
    if (user && user.cargo && roleEl) roleEl.textContent = user.cargo;
  } catch (err) {
    console.error('Erro ao buscar usuário:', err);
  }
}



// ====== Função de logout ======
function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  window.location.href = 'index.html';
}

// ====== Proteger página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
  }
}

// ====== Inicialização ======
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  applyThemeColor();
  showLoggedUser();

  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
     logout();
    });
  }
});

// Atualiza automaticamente quando outra aba altera localStorage
window.addEventListener('storage', (e) => {
  if (e.key === 'themeColor') {
    applyThemeColor();
  }
});

// Função para alterar o tema no mesmo documento e salvar no localStorage
function setThemeColor(color) {
  if (!color) return;
  localStorage.setItem('themeColor', color);
  applyThemeColor();
}
window.setThemeColor = setThemeColor;
