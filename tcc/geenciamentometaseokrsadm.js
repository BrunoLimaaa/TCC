/*
  Versão segura do JS externo que altera apenas a sidebar.
  Usa window._gmok_sidebar para evitar redeclaração com scripts inline.
*/
(function(){
  if (window._gmok_adm_init) return; // evita duplicata
  window._gmok_adm_init = true;

  const HIGHLIGHT_BG = '#a9b6af';
  const LOGOUT_BG = '#6a8a74';
  const cardMap = {
    '#fce442': '#FFF6B3',
    '#1c5c8c': '#AEB4F5',
    '#d4534e': '#E8BAB9',
    '#e6eddf': '#e6eddf'
  };

  function normalizeHex(h){ return (h || '').toString().trim().toLowerCase(); }
  function getTone(hex){ const n = normalizeHex(hex); return cardMap[n] || hex || '#b7c6bb'; }
  function getContrast(hex){
    if(!hex || !hex.startsWith('#')) return '#000';
    let h = hex.slice(1); if(h.length===3) h = h.split('').map(c=>c+c).join('');
    const r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
    const lum = 0.2126*(r/255)+0.7152*(g/255)+0.0722*(b/255);
    return lum > 0.6 ? '#000' : '#fff';
  }

  // encontra o botão de gerenciamento robustamente
  function findGerenciamentoButton(sidebar){
    // 1) por data-attribute (recomendado no HTML)
    const byData = sidebar.querySelector('[data-sidebar-key="gerenciamento"]');
    if(byData) return byData;

    // 2) por texto (case-insensitive)
    const buttons = Array.from(sidebar.querySelectorAll('button, a'));
    const byText = buttons.find(b => (b.textContent||'').toUpperCase().includes('GERENCIAMENTO') &&
                                     (b.textContent||'').toUpperCase().includes('METAS'));
    if(byText) return byText;

    // 3) por ícone fa-bullseye dentro do li
    const liWithIcon = sidebar.querySelector('li i.fa-bullseye, li i.fa-dot-circle, li i.fas.fa-bullseye');
    if(liWithIcon){
      const parentBtn = liWithIcon.closest('button') || liWithIcon.closest('a') || liWithIcon.closest('li')?.querySelector('button, a');
      if(parentBtn) return parentBtn;
    }

    // fallback: primeiro button
    return buttons[0] || null;
  }

  function applySidebarFromThemeColor(){
    const sidebar = document.querySelector('.sidebar');
    if(!sidebar) return;
    const saved = normalizeHex(localStorage.getItem('themeColor')) || '#b7c6bb';
    const tone = getTone(saved);
    const contrast = getContrast(tone);

    sidebar.style.setProperty('background-color', tone, 'important');

    const items = sidebar.querySelectorAll('ul li button, ul li > button, a');
    const gerBtn = findGerenciamentoButton(sidebar);

    items.forEach(btn => {
      // logout fixed
      if (btn.classList.contains('logout') || btn.classList.contains('logout-btn')) {
        btn.style.setProperty('background-color', LOGOUT_BG, 'important');
        btn.style.setProperty('color', '#fff', 'important');
        btn.style.setProperty('font-weight', '600', 'important');
        btn.style.setProperty('border-radius', '0.5rem', 'important');
        return;
      }

      // highlight only the gerenciamento button found
      if (gerBtn && btn.isSameNode(gerBtn)) {
        btn.style.setProperty('background-color', HIGHLIGHT_BG, 'important');
        btn.style.setProperty('color', '#000', 'important');
        btn.style.setProperty('font-weight', '600', 'important');
        btn.style.setProperty('border-radius', '0.75rem', 'important');
        return;
      }

      // normal sidebar buttons follow tone
      btn.style.setProperty('background-color', tone, 'important');
      btn.style.setProperty('color', contrast, 'important');
      btn.style.setProperty('font-weight', '400', 'important');
    });

    // icons inside sidebar
    sidebar.querySelectorAll('ul li > i, ul li i').forEach(i => {
      i.style.setProperty('color', getContrast(tone), 'important');
    });
  }

  // observe mutations so if HTML is changed dynamically (or edited), we reapply
  const observer = new MutationObserver((mutations) => {
    // if sidebar added/changed -> reapply
    for(const m of mutations){
      if(m.addedNodes.length || m.removedNodes.length || m.type === 'attributes'){
        applySidebarFromThemeColor();
        break;
      }
    }
  });

  function startObserver(){
    const sidebar = document.querySelector('.sidebar');
    if(!sidebar) return;
    observer.observe(sidebar, { childList: true, subtree: true, attributes: true });
  }

  // Exposed helpers
  window.applySidebarFromThemeColorAdm = applySidebarFromThemeColor;
  window.setSidebarColorAdm = function(hex){ localStorage.setItem('themeColor', hex); applySidebarFromThemeColor(); };

  // init on load and try to start observer (also retry if sidebar isn't present yet)
  function init(){
    applySidebarFromThemeColor();
    startObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // retry in case user edits HTML after load (keeps script robust)
  setTimeout(() => {
    if (!document.querySelector('.sidebar')) {
      document.body.addEventListener('DOMNodeInserted', function once(){ 
        applySidebarFromThemeColor(); startObserver();
        document.body.removeEventListener('DOMNodeInserted', once);
      });
    }
  }, 500);
})();
