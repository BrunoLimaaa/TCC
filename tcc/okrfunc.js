// Função para escurecer a cor
function darkenColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = (num >> 16) - percent;
  const g = ((num >> 8) & 0x00FF) - percent;
  const b = (num & 0x0000FF) - percent;
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

// Função para limitar valores entre 0 e 255
function clamp(val) {
  return Math.max(0, Math.min(255, val));
}

// Aplica o mesmo comportamento de tema do CEO: muda o fundo da sidebar e mantém OKRs em destaque
function applyThemeColor() {
  const original = (localStorage.getItem('themeColor') || '#fce442').toLowerCase();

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

  const raw = original;
  const sidebar = document.querySelector('aside.sidebar') || document.querySelector('.sidebar') || document.querySelector('nav');
  if (!sidebar) return;

  sidebar.style.setProperty('background-color', sidebarColor, 'important');

  // helper para aplicar o estilo "logout" (mesmas propriedades)
  function applyLogoutStyle(el) {
    if (!el || !el.style) return;
    el.style.setProperty('background-color', '#6a8a74', 'important');
    el.style.setProperty('color', '#fff', 'important');
    el.style.setProperty('font-weight', '600', 'important');
    el.style.setProperty('border-radius', '0.5rem', 'important');
  }

  // encontra o item OKRs (li/a/button) e determina o elemento que deve receber o estilo
  const okrsContainer = sidebar.querySelector('#okrs-item') || Array.from(sidebar.querySelectorAll('button,a,li')).find(b => {
    const txt = (b.textContent||'').toUpperCase();
    return txt.includes("OKR");
  }) || null;

  // determinar o alvo real (button ou a dentro do container, ou o próprio container)
  const okrsTarget = okrsContainer
    ? ((okrsContainer.tagName === 'BUTTON' || okrsContainer.tagName === 'A') ? okrsContainer : (okrsContainer.querySelector('button, a') || okrsContainer))
    : null;

  if (okrsTarget) {
    applyLogoutStyle(okrsTarget);
  }

  const items = Array.from(sidebar.querySelectorAll('button, a, li, .nav-link'));
  items.forEach(it => {
    // não sobrescrever o destaque do OKRs (compara com o alvo real)
    if (okrsTarget && (it.isSameNode(okrsTarget) || (it.contains && it.contains(okrsTarget)) || (okrsTarget.contains && okrsTarget.contains(it)))) return;

    if (it.classList && (it.classList.contains('logout') || it.classList.contains('logout-btn'))) {
      applyLogoutStyle(it);
      return;
    }

    const el = (it.tagName === 'BUTTON' || it.tagName === 'A') ? it : (it.querySelector('button, a') || it);
    if (el) {
      el.style.setProperty('background-color', sidebarColor, 'important');
      el.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
      el.style.setProperty('font-weight', '400', 'important');
      el.style.setProperty('border-radius', '0.375rem', 'important');
    }
  });

  sidebar.querySelectorAll('i, svg').forEach(ic => {
    ic.style.setProperty('color', isDark(sidebarColor) ? '#fff' : '#000', 'important');
  });
}

// garantir execução inicial e quando themeColor mudar
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => { applyThemeColor(); });
} else {
  applyThemeColor();
}
window.addEventListener('storage', (e) => { if (e.key === 'themeColor') applyThemeColor(); });

// Função para carregar e atualizar os OKRs dinamicamente
function loadDynamicOKRs() {
  // Buscar dados do localStorage
  const savedMetas = JSON.parse(localStorage.getItem('empresaMetas')) || [];
  const savedOKRs = JSON.parse(localStorage.getItem('empresaOKRs')) || [];
  
  console.log('Dados carregados:', { savedMetas, savedOKRs });
  
  // ATUALIZAR PRIMEIRO CARD (VENDAS) - Expandido
  updateFirstOKRCard(savedMetas, savedOKRs);
  
  // ATUALIZAR SEGUNDO CARD (COMUNICAÇÃO) - Recolhido
  updateSecondOKRCard(savedMetas, savedOKRs);
  
  // ATUALIZAR TERCEIRO CARD (TRABALHO EM EQUIPE) - Recolhido
  updateThirdOKRCard(savedMetas, savedOKRs);
}

// Atualizar primeiro card (VENDAS) - Expandido
function updateFirstOKRCard(savedMetas, savedOKRs) {
  const tituloElement = document.getElementById('vendas-titulo');
  const resultadosElement = document.getElementById('vendas-resultados');
  
  const primeiraMeta = savedMetas[0];
  const primeiroOKR = savedOKRs[0];
  
  // Atualizar título se existir
  if (tituloElement && primeiraMeta && primeiraMeta.objetivo) {
    tituloElement.textContent = `OBJETIVO: ${primeiraMeta.objetivo}`;
  }
  
  // Limpar resultados
  resultadosElement.innerHTML = '';
  
  // Adicionar Resultado Chave 1.1 (meta principal)
  if (primeiraMeta && primeiraMeta.meta) {
    const metaDiv = document.createElement('div');
    metaDiv.className = 'bg-[#3a6a3a] rounded-md p-3 flex justify-between items-start';
    metaDiv.innerHTML = `
      <div>
        <p class="font-semibold text-sm leading-5">Resultados Chaves 1.1:</p>
        <p class="text-xs leading-4 mt-1">${primeiraMeta.meta}</p>
      </div>
      <div class="text-right text-xs font-semibold">
        <p>ATUAL:</p>
        <p class="mt-1">${primeiraMeta.atual || '0%'}</p>
      </div>
    `;
    resultadosElement.appendChild(metaDiv);
  }
  
  // Adicionar OKRs adicionais (1.2, 1.3, etc.) se existirem
  if (primeiroOKR && primeiroOKR.okrs && primeiroOKR.okrs.length > 0) {
    primeiroOKR.okrs.forEach((okr, index) => {
      const okrDiv = document.createElement('div');
      okrDiv.className = 'bg-[#3a6a3a] rounded-md p-3 flex justify-between items-start';
      okrDiv.innerHTML = `
        <div>
          <p class="font-semibold text-sm leading-5">Resultados Chaves 1.${index + 2}</p>
          <p class="text-xs leading-4 mt-1">${okr.descricao}</p>
        </div>
        <div class="text-right text-xs font-semibold">
          <p>ATUAL:</p>
          <p class="mt-1">${okr.atual}</p>
        </div>
      `;
      resultadosElement.appendChild(okrDiv);
    });
  }
  
  // Se não houver dados, manter o conteúdo padrão
  if (!primeiraMeta && !primeiroOKR) {
    resultadosElement.innerHTML = `
      <div class="bg-[#3a6a3a] rounded-md p-3 flex justify-between items-start">
        <div>
          <p class="font-semibold text-sm leading-5">Resultados Chaves 1.1:</p>
          <p class="text-xs leading-4 mt-1">Atingir 2000 Reais</p>
        </div>
        <div class="text-right text-xs font-semibold">
          <p>ATUAL:</p>
          <p class="mt-1">15%</p>
        </div>
      </div>
      <div class="bg-[#3a6a3a] rounded-md p-3 flex justify-between items-start">
        <div>
          <p class="font-semibold text-sm leading-5">Resultados Chaves 1.2</p>
          <p class="text-xs leading-4 mt-1">Atingir 9000 Reais</p>
        </div>
        <div class="text-right text-xs font-semibold">
          <p>ATUAL:</p>
          <p class="mt-1">3,33%</p>
        </div>
      </div>
      <div class="bg-[#3a6a3a] rounded-md p-3 flex justify-between items-start">
        <div>
          <p class="font-semibold text-sm leading-5">Resultados Chaves 1.3</p>
          <p class="text-xs leading-4 mt-1">Atingir 30% em vendas de calça</p>
        </div>
        <div class="text-right text-xs font-semibold">
          <p>ATUAL:</p>
          <p class="mt-1">100%</p>
        </div>
      </div>
    `;
  }
}

// Atualizar segundo card (COMUNICAÇÃO) - Recolhido
function updateSecondOKRCard(savedMetas, savedOKRs) {
  const tituloElement = document.getElementById('comunicacao-titulo');
  const infoElement = document.getElementById('comunicacao-info');
  
  const segundaMeta = savedMetas[1];
  const segundoOKR = savedOKRs[1];
  
  // Atualizar título se existir
  if (tituloElement && segundaMeta && segundaMeta.objetivo) {
    tituloElement.textContent = `OBJETIVO: ${segundaMeta.objetivo}`;
  }
  
  // Atualizar informações
  if (infoElement) {
    const spans = infoElement.querySelectorAll('span');
    if (spans.length >= 2) {
      // Calcular total de resultados chaves
      const totalResultados = 1 + (segundoOKR && segundoOKR.okrs ? segundoOKR.okrs.length : 0);
      spans[0].textContent = `${totalResultados} Resultados Chaves`;
      
      // Atualizar status
      const status = (segundaMeta && segundaMeta.concluido) ? 'Concluído' : 'Aberto';
      spans[1].textContent = status;
    }
  }
}

// Atualizar terceiro card (TRABALHO EM EQUIPE) - Recolhido
function updateThirdOKRCard(savedMetas, savedOKRs) {
  const tituloElement = document.getElementById('equipe-titulo');
  const infoElement = document.getElementById('equipe-info');
  
  const terceiraMeta = savedMetas[2];
  const terceiroOKR = savedOKRs[2];
  
  // Atualizar título se existir
  if (tituloElement && terceiraMeta && terceiraMeta.objetivo) {
    tituloElement.textContent = `OBJETIVO: ${terceiraMeta.objetivo}`;
  }
  
  // Atualizar informações
  if (infoElement) {
    const spans = infoElement.querySelectorAll('span');
    if (spans.length >= 2) {
      // Calcular total de resultados chaves
      const totalResultados = 1 + (terceiroOKR && terceiroOKR.okrs ? terceiroOKR.okrs.length : 0);
      spans[0].textContent = `${totalResultados} Resultados Chaves`;
      
      // Atualizar status
      const status = (terceiraMeta && terceiraMeta.concluido) ? 'Concluído' : 'Aberto';
      spans[1].textContent = status;
    }
  }
}

window.addEventListener('DOMContentLoaded', () => {
  // Seleciona e liga os listeners apenas depois do DOM estar pronto
  const colorCircles = document.querySelectorAll('.color-circle');
  const sidebar = document.querySelector('.sidebar');
  const sairBtn = document.querySelector('.sidebar .logout');

  // Troca cor ao clicar
  colorCircles.forEach(circle => {
    circle.addEventListener('click', () => {
      const color = circle.getAttribute('data-color');
      localStorage.setItem('themeColor', color);
      applyThemeColor();
    });
  });

  applyThemeColor();
  loadDynamicOKRs();
});
// ====== Logout ======
function logout() {
  localStorage.removeItem('token');
  window.location.href = 'index.html';
}

// ====== Protege página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) window.location.href = 'index.html';
}

// ====== Inicialização ======
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  applyThemeColor();
  loadDynamicOKRs();
  showLoggedUser();

  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', e => {
      e.preventDefault();
       logout();
    });
  }
});