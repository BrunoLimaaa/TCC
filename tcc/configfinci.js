const colorButtons = document.querySelectorAll('.rounded-full');
const sidebar = document.querySelector('nav');
const sairBtn = document.querySelector('button');

const colorMap = {
  'rgb(252, 228, 66)': '#fce442', 
  'rgb(28, 92, 140)': '#1c5c8c',  
  'rgb(212, 83, 78)': '#d4534e',    
  'rgb(230, 237, 223)': '#e6eddf'    
};

// mapeamento para a tonalidade dos cards (sidebar deve usar mesma tonalidade dos cards)
const cardMap = {
  '#fce442': '#FFF6B3',
  '#1c5c8c': '#AEB4F5',
  '#d4534e': '#E8BAB9',
  '#e6eddf': '#e6eddf'
};

// substitui o bloco que trata clique nas cores e a aplicação do tema para comportar-se igual ao configadm
colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const bgColor = getComputedStyle(button).backgroundColor;
    const hexColor = colorMap[bgColor];
    if (!hexColor) return;

    // salva a cor "original"
    setThemeColor(hexColor);

    // sidebar mostra a tonalidade mapeada (mesma dos cards)
    const tone = cardMap[hexColor] || hexColor;
    const sidebarEl = document.querySelector('nav') || document.querySelector('.sidebar') || document.querySelector('aside');
    if (sidebarEl) sidebarEl.style.setProperty('background-color', tone, 'important');

    // contraste e texto
    function isDark(hex){
      try {
        let h = (hex||'').replace('#','').trim();
        if (h.length === 3) h = h.split('').map(c=>c+c).join('');
        const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
        return ((0.299*r + 0.587*g + 0.114*b)/255) < 0.6;
      } catch { return false; }
    }
    const textColor = isDark(hexColor) ? '#fff' : '#000';

    // aplicar cor ao botão "CONFIGURAÇÕES" (se existir) dentro da sidebar
    const settingsBtn = sidebarEl && Array.from(sidebarEl.querySelectorAll('a, button, li'))
      .find(el => {
        const txt = (el.textContent || '').toUpperCase();
        const aria = (el.getAttribute && el.getAttribute('aria-label') || '').toUpperCase();
        return txt.includes('CONFIGURA') || aria.includes('CONFIGURA') || (el.id || '').toUpperCase().includes('CONFIG');
      });
    if (settingsBtn) {
      settingsBtn.style.setProperty('background-color', hexColor, 'important');
      settingsBtn.style.setProperty('color', textColor, 'important');
      settingsBtn.style.setProperty('font-weight', '600', 'important');
    }

    // aplica mesma cor ao botão de sair
    const logoutBtn = (sidebarEl && (sidebarEl.querySelector('.logout-btn') || sidebarEl.querySelector('.logout'))) || sairBtn || document.querySelector('.logout-btn') || document.querySelector('.logout');
    if (logoutBtn) {
      logoutBtn.style.setProperty('background-color', hexColor, 'important');
      logoutBtn.style.setProperty('color', textColor, 'important');
      logoutBtn.style.setProperty('font-weight', '600', 'important');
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
    const nav = document.querySelector('nav') || document.querySelector('.sidebar') || document.querySelector('aside');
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

    // aplicar apenas CONFIGURAÇÕES e SAIR (não alterar outros itens)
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
