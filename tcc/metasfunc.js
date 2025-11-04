const pizzaElem = document.getElementById('graficoPizza');
if (pizzaElem) {
  const pizzaCtx = pizzaElem.getContext('2d');
  new Chart(pizzaCtx, {
    type: 'doughnut',
    data: {
      labels: ['Concluído', 'Restante'],
      datasets: [{
        data: [80, 20],
        backgroundColor: ['#27ae60', '#ecf0f1']
      }]
    }
  });
}

const linhaElem = document.getElementById('graficoLinha');
if (linhaElem) {
  const linhaCtx = linhaElem.getContext('2d');
  new Chart(linhaCtx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
      datasets: [{
        label: 'Progresso',
        data: [10, 20, 35, 50, 65, 80],
        borderColor: '#2980b9',
        fill: false
      }]
    }
  });
}

const barraElem = document.getElementById('graficoBarra');
if (barraElem) {
  const barraCtx = barraElem.getContext('2d');
  new Chart(barraCtx, {
    type: 'bar',
    data: {
      labels: ['Meta 1', 'Meta 2', 'Meta 3'],
      datasets: [{
        label: 'Progresso',
        data: [70, 85, 60],
        backgroundColor: ['#8e44ad', '#e67e22', '#16a085']
      }]
    }
  });
}

// --- Sidebar Theme ---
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

  // localizar elementos chave
  const metasNode = Array.from(document.querySelectorAll('nav li, nav a, nav button')).find(li =>
    (li.textContent||'').toUpperCase().includes('METAS')
  );
  const metasEl = metasNode ? ((metasNode.tagName === 'BUTTON' || metasNode.tagName === 'A') ? metasNode : (metasNode.querySelector('button, a') || metasNode)) : null;

  const inicioNode = Array.from(document.querySelectorAll('nav li, nav a, nav button')).find(li =>
    (li.textContent||'').toUpperCase().includes('INICIO')
  );
  const inicioEl = inicioNode ? ((inicioNode.tagName === 'BUTTON' || inicioNode.tagName === 'A') ? inicioNode : (inicioNode.querySelector('button, a') || inicioNode)) : null;

  const sairNode = Array.from(document.querySelectorAll('nav li, nav a, nav button, .logout-btn')).find(li =>
    (li.textContent||'').toUpperCase().includes('SAIR')
  );
  const sairEl = sairNode ? ((sairNode.tagName === 'BUTTON' || sairNode.tagName === 'A') ? sairNode : (sairNode.querySelector('button, a') || sairNode)) : null;

  // estilo de destaque (cor + sombra) aplicado ao METAS e SAIR
  const highlightColor = accessBtnColor || '#a9b6af';
  const highlightText = isDark(highlightColor) ? '#fff' : '#000';
  const highlightBoxShadow = '2px 2px 6px rgba(0,0,0,0.12)';

  function applyHighlight(el) {
    if (!el || !el.style) return;
    el.style.setProperty('background-color', highlightColor, 'important');
    el.style.setProperty('color', highlightText, 'important');
    el.style.setProperty('font-weight', '600', 'important');
    el.style.setProperty('border-radius', '0.5rem', 'important');
    el.style.setProperty('box-shadow', highlightBoxShadow, 'important');
  }

  // remover sombra/borda do INICIO explicitamente
  if (inicioEl && inicioEl.style) {
    inicioEl.style.setProperty('box-shadow', 'none', 'important');
  }

  // aplicar destaque ao METAS e manter SAIR com o mesmo estilo (se encontrados)
  if (metasEl) applyHighlight(metasEl);
  if (sairEl) applyHighlight(sairEl);

  // aplicar cor do tema nos demais itens (sem tocar METAS/SAIR já destacados)
  const items = Array.from(document.querySelectorAll('nav li, nav a, nav button'));
  items.forEach(it => {
    // não sobrescrever METAS ou SAIR destacados
    if ((metasEl && (it.isSameNode(metasEl) || (it.contains && it.contains(metasEl)) || (metasEl.contains && metasEl.contains(it)))) ||
        (sairEl && (it.isSameNode(sairEl) || (it.contains && it.contains(sairEl)) || (sairEl.contains && sairEl.contains(it))))) {
      return;
    }

    // também não aplicar sombra ao INICIO
    if (inicioEl && (it.isSameNode(inicioEl) || (it.contains && it.contains(inicioEl)) || (inicioEl.contains && inicioEl.contains(it)))) {
      if (it.style) it.style.setProperty('box-shadow', 'none', 'important');
      return;
    }

    const el = (it.tagName === 'BUTTON' || it.tagName === 'A') ? it : (it.querySelector('button') || it.querySelector('a') || it);
    if (el && el.style) {
      el.style.setProperty('background-color', sidebarColor, 'important');
      el.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
      el.style.setProperty('font-weight', '400', 'important');
      el.style.setProperty('border-radius', '0.375rem', 'important');
      el.style.setProperty('box-shadow', 'none', 'important');
    }
  });

  // ajustar ícones para contraste
  document.querySelectorAll('nav i, nav svg').forEach(ic => {
    ic.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
  });

  // aplicar cor nos cards/conteúdo
  const themedEls = document.querySelectorAll('main .rounded-xl, main .card-verde, main .card-upload, main .chart-box, main section');
  themedEls.forEach(el => {
    if (el.closest && el.closest('nav')) return;
    el.style.setProperty('background-color', cardColor, 'important');
    el.style.color = isDark(cardColor) ? '#ffffff' : '#000000';
  });

  // botões "ACESSAR" mantêm a cor original do tema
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

// garante execução e reexecução quando a página carrega ou themeColor muda
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', applyThemeColor);
} else {
  applyThemeColor();
}
window.addEventListener('storage', (e) => {
  if (e.key === 'themeColor') applyThemeColor();
});

// ====== Função de logout ======
function logout() {
  localStorage.removeItem('token'); // apaga o token salvo
  window.location.href = 'index.html'; // volta para a tela de login
}

// ====== Protege a página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
  }
}

// Executa ao carregar a página (proteção + bind logout)
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  applyThemeColor();
  if (typeof showLoggedUser === 'function') showLoggedUser();

  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = 'index.html';
    });
  }
});
