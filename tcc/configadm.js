const colorButtons = document.querySelectorAll('.rounded-full');
const sidebar = document.querySelector('nav');
const sairBtn = document.querySelector('button');

const colorMap = {
  'rgb(252, 228, 66)': '#fce442', 
  'rgb(28, 92, 140)': '#1c5c8c',  
  'rgb(212, 83, 78)': '#d4534e',    
  'rgb(230, 237, 223)': '#e6eddf'    
};

// tonalidade dos cards -> usada também pela sidebar
const cardMap = {
  '#fce442': '#FFF6B3',
  '#1c5c8c': '#AEB4F5',
  '#d4534e': '#E8BAB9',
  '#e6eddf': '#e6eddf'
};

colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const bgColor = getComputedStyle(button).backgroundColor;
    const hexColor = colorMap[bgColor];

    if (hexColor) {
      // salva original para uso dos botões "ACESSAR" em outras telas
      setThemeColor(hexColor);

      // aplica tonalidade dos cards na sidebar para visual coerente
      const tone = cardMap[hexColor] || hexColor;
      if (sidebar) sidebar.style.backgroundColor = tone;

      // garantir que o botão de logout e o botão em destaque usem a mesma cor "original" (hexColor)
      // procura destaque dentro da sidebar
      let destaque = null;
      if (sidebar) {
        destaque = Array.from(sidebar.querySelectorAll('a, button, li'))
          .find(el => {
            const txt = (el.textContent || '').toUpperCase();
            return txt.includes('ACESSAR') || txt.includes('INICIO') || txt.includes('OKR');
          });
      }
      // aplica cor de destaque (hexColor) e contraste
      function isDark(hex){
        try {
          let h = (hex||'').replace('#','');
          if (h.length === 3) h = h.split('').map(c=>c+c).join('');
          const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
          return ((0.299*r + 0.587*g + 0.114*b)/255) < 0.6;
        } catch { return false; }
      }
      const textColor = isDark(hexColor) ? '#fff' : '#000';

      if (destaque) {
        destaque.style.setProperty('background-color', hexColor, 'important');
        destaque.style.setProperty('color', textColor, 'important');
        destaque.style.setProperty('font-weight', '600', 'important');
      }

      // aplica mesma cor ao botão de sair (procura preferencialmente dentro da sidebar)
      const logoutBtn = (sidebar && (sidebar.querySelector('.logout-btn') || sidebar.querySelector('.logout'))) || sairBtn;
      if (logoutBtn) {
        logoutBtn.style.setProperty('background-color', hexColor, 'important');
        logoutBtn.style.setProperty('color', textColor, 'important');
        logoutBtn.style.setProperty('font-weight', '600', 'important');
      }
    }
  });
});

function darkenColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = (num >> 16) - percent;
  const g = ((num >> 8) & 0x00FF) - percent;
  const b = (num & 0x0000FF) - percent;
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

function clamp(val) {
  return Math.max(0, Math.min(255, val));
}
function setThemeColor(color) {
    localStorage.setItem('themeColor', color);
    applyThemeColor();
}

function applyThemeColor() {
    const original = localStorage.getItem('themeColor');
    if (!original) return;
    const tone = cardMap[original] || original;
    const nav = document.querySelector('nav') || document.querySelector('.sidebar');
    if (!nav) return;
    nav.style.setProperty('background-color', tone, 'important');

    // contraste simples
    function isDark(hex){
      try {
        let h = (hex||'').replace('#','').trim();
        if (h.length === 3) h = h.split('').map(c=>c+c).join('');
        const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
        return ((0.299*r + 0.587*g + 0.114*b)/255) < 0.6;
      } catch { return false; }
    }

    const accessColor = original;
    const textColor = isDark(accessColor) ? '#fff' : '#000';

    // aplica a tonalidade base (sidebar tone) aos itens — sem tocar em destaque/saír/configurações
    Array.from(nav.querySelectorAll('a, button, li')).forEach(el => {
      // pule botões de destaque específicos que vamos ajustar depois
      const txt = (el.textContent || '').toUpperCase();
      if (txt.includes('CONFIGURA') || el.classList.contains('logout-btn')) return;
      el.style.setProperty('background-color', tone, 'important');
      el.style.setProperty('color', isDark(tone) ? '#fff' : '#000', 'important');
      el.style.setProperty('font-weight', '400', 'important');
    });

    // APLICAR COR AO BOTÃO "CONFIGURAÇÕES" (dentro da sidebar)
    const settingsBtn = Array.from(nav.querySelectorAll('a, button, li'))
      .find(el => {
        const txt = (el.textContent || '').toUpperCase();
        const aria = (el.getAttribute && el.getAttribute('aria-label') || '').toUpperCase();
        return txt.includes('CONFIGURA') || aria.includes('CONFIGURA') || (el.id || '').toUpperCase().includes('CONFIG');
      });
    if (settingsBtn) {
      settingsBtn.style.setProperty('background-color', accessColor, 'important');
      settingsBtn.style.setProperty('color', textColor, 'important');
      settingsBtn.style.setProperty('font-weight', '600', 'important');
    }

    // aplicar mesma cor ao botão de logout (procura preferencialmente dentro da nav)
    const logoutBtn = nav.querySelector('.logout-btn') || nav.querySelector('.logout') || sairBtn;
    if (logoutBtn) {
      logoutBtn.style.setProperty('background-color', accessColor, 'important');
      logoutBtn.style.setProperty('color', textColor, 'important');
      logoutBtn.style.setProperty('font-weight', '600', 'important');
    }
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
async function showLoggedUser() {
  const API_BASE = "http://localhost:4000";
  const token = localStorage.getItem('token');
  const nameEl = document.getElementById('userName');
  const roleEl = document.getElementById('userRole');

  if (!token || !nameEl) return;

  const payload = parseJwt(token);
  if (!payload?.id) return;

  try {
    const res = await fetch(`${API_BASE}/usuario/${payload.id}`);
    const user = await res.json();
    if (user.nome) nameEl.textContent = user.nome;
    if (user.cargo && roleEl) roleEl.textContent = user.cargo;
  } catch (err) {
    console.error('Erro ao buscar usuário:', err);
  }
}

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
  } catch {
    return null;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  applyThemeColor();
  showLoggedUser();
});
async function showLoggedUser() {
  const API_BASE = "http://localhost:4000";
  const token = localStorage.getItem('token');
  const nameEl = document.getElementById('userName');
  const roleEl = document.getElementById('userRole');

  if (!token || !nameEl) return;

  const payload = parseJwt(token);
  if (!payload?.id) return;

  try {
    const res = await fetch(`${API_BASE}/usuario/${payload.id}`);
    const user = await res.json();
    if (user.nome) nameEl.textContent = user.nome;
    if (user.cargo && roleEl) roleEl.textContent = user.cargo;
  } catch (err) {
    console.error('Erro ao buscar usuário:', err);
  }
}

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
  } catch {
    return null;
  }
}

window.addEventListener('DOMContentLoaded', () => {
  applyThemeColor();
  showLoggedUser();
});
