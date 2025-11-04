// Substitua todo o conteúdo do arquivo por este. Versão simples e robusta,
// inspirada em inicioadm.js: aplica só o fundo da sidebar e mantém o item
// ativo ('.nav-link.active') com destaque fixo.
(function(){
  const HIGHLIGHT_BG = '#a8b5ae'; // cor do destaque que você pediu
  const LOGOUT_BG = '#6a8a74';

  const cardMap = {
    '#fce442': '#FFF6B3',
    '#1c5c8c': '#AEB4F5',
    '#d4534e': '#E8BAB9',
    '#e6eddf': '#e6eddf'
  };

  function normalize(h){ return (h || '').toString().trim().toLowerCase(); }
  function toneFor(hex){ return cardMap[normalize(hex)] || hex || '#b7c6bb'; }

  function contrastFor(hex){
    if(!hex) return '#000';
    // aceita formatos rgb(...) também
    if (hex.startsWith('rgb')) {
      const nums = hex.replace(/rgba?\(|\)|\s/g,'').split(',');
      const r = +nums[0], g = +nums[1], b = +nums[2];
      const lum = 0.2126*(r/255) + 0.7152*(g/255) + 0.0722*(b/255);
      return lum > 0.6 ? '#000' : '#fff';
    }
    if(!hex.startsWith('#')) return '#000';
    let h = hex.slice(1);
    if(h.length === 3) h = h.split('').map(c=>c+c).join('');
    const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
    const lum = 0.2126*(r/255) + 0.7152*(g/255) + 0.0722*(b/255);
    return lum > 0.6 ? '#000' : '#fff';
  }

  function applyThemeColor() {
    const raw = (localStorage.getItem('themeColor') || '#b7c6bb').toLowerCase();
    const cardMap = {
      '#fce442': '#FFF6B3',
      '#1c5c8c': '#AEB4F5',
      '#d4534e': '#E8BAB9',
      '#e6eddf': '#e6eddf'
    };
    const sidebarTone = cardMap[raw] || raw;
    const highlight = raw;

    function isDark(hex){
      try {
        let h = (hex||'').replace('#','');
        if (h.length === 3) h = h.split('').map(c=>c+c).join('');
        const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
        const lum = (0.299*r + 0.587*g + 0.114*b) / 255;
        return lum < 0.6;
      } catch { return false; }
    }

    const sidebar = document.querySelector('aside.sidebar') || document.querySelector('.sidebar');
    if (!sidebar) return;
    sidebar.style.setProperty('background-color', sidebarTone, 'important');

    const destaque = Array.from(sidebar.querySelectorAll('a, button, li, .nav-link'))
      .find(el => (el.textContent||'').toUpperCase().includes('METAS'));

    const logoutBtn = sidebar.querySelector('.logout-btn');

    Array.from(sidebar.querySelectorAll('a, button, li, .nav-link')).forEach(el => {
      if (el === destaque) return;
      if (el === logoutBtn) return;
      el.style.setProperty('background-color', sidebarTone, 'important');
      el.style.setProperty('color', isDark(sidebarTone) ? '#fff' : '#000', 'important');
      el.style.setProperty('font-weight', '400', 'important');
    });

    const highlightText = isDark(highlight) ? '#fff' : '#000';
    if (destaque) {
      destaque.style.setProperty('background-color', highlight, 'important');
      destaque.style.setProperty('color', highlightText, 'important');
      destaque.style.setProperty('font-weight', '600', 'important');
    }
    if (logoutBtn) {
      logoutBtn.style.setProperty('background-color', highlight, 'important');
      logoutBtn.style.setProperty('color', highlightText, 'important');
      logoutBtn.style.setProperty('font-weight', '600', 'important');
    }
  }

  // Chama no carregamento e quando localStorage mudar
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      applyThemeColor();
    });
  } else {
    applyThemeColor();
  }

  window.addEventListener('storage', (e) => {
    if (e.key === 'themeColor') applyThemeColor();
  });

  // expõe função para uso manual / console
  window.applySidebarTheme = applyThemeColor;
  window.setThemeColor = function(hex){
    if (!hex) return;
    localStorage.setItem('themeColor', hex);
    applyThemeColor();
  };
})();

