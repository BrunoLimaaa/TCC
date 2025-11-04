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

// Aplica a cor do tema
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

  const sidebar = document.querySelector('.sidebar');
  if (!sidebar) return;
  sidebar.style.setProperty('background-color', sidebarTone, 'important');

  const destaque = Array.from(sidebar.querySelectorAll('a, button, li'))
    .find(el => (el.textContent||'').toUpperCase().includes('OKRSA'));

  const logoutBtn = sidebar.querySelector('.logout-btn') || sidebar.querySelector('.logout');

  Array.from(sidebar.querySelectorAll('a, button, li')).forEach(btn => {
    if (btn === destaque) return;
    if (btn === logoutBtn) return;
    btn.style.setProperty('background-color', sidebarTone, 'important');
    btn.style.setProperty('color', isDark(sidebarTone) ? '#fff' : '#000', 'important');
    btn.style.setProperty('font-weight', '400', 'important');
  });

  const highlightText = isDark(highlight) ? '#fff' : '#000';
  if (destaque) {
    destaque.style.setProperty('background-color', highlight, 'important');
    destaque.style.setProperty('color', highlightText, 'important');
    destaque.style.setProperty('font-weight', '700', 'important');
  }
  if (logoutBtn) {
    logoutBtn.style.setProperty('background-color', highlight, 'important');
    logoutBtn.style.setProperty('color', highlightText, 'important');
    logoutBtn.style.setProperty('font-weight', '600', 'important');
  }
}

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

// helper seguro para setar innerHTML sem lançar se o elemento não existir
function safeSetHTML(selectorOrEl, html) {
  if (!selectorOrEl) return;
  const el = (typeof selectorOrEl === 'string') ?
    document.getElementById(selectorOrEl) || document.querySelector(selectorOrEl) :
    selectorOrEl;
  if (el) el.innerHTML = html;
}

// Atualizar primeiro card (VENDAS) - Expandido
function updateFirstOKRCard(savedMetas, savedOKRs) {
  const card = document.getElementById('csv-objective-title');
  if (!card) {
    console.warn('updateFirstOKRCard: elemento csv-objective-title não encontrado — pulando atualização.');
    return;
  }

  const tituloElement = document.getElementById('vendas-titulo');
  const resultadosElement = document.getElementById('vendas-resultados');

  const primeiraMeta = savedMetas[0];
  const primeiroOKR = savedOKRs[0];

  if (tituloElement && primeiraMeta && primeiraMeta.objetivo) {
    tituloElement.textContent = `OBJETIVO: ${primeiraMeta.objetivo}`;
  }

  if (!resultadosElement) {
    console.warn('updateFirstOKRCard: elemento vendas-resultados não encontrado — não será atualizado.');
    return;
  }

  resultadosElement.innerHTML = '';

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

  if (primeiroOKR && Array.isArray(primeiroOKR.okrs) && primeiroOKR.okrs.length > 0) {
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
          <p class="mt-1">${okr.atual || '0%'}</p>
        </div>
      `;
      resultadosElement.appendChild(okrDiv);
    });
  }

  if (!primeiraMeta && !(primeiroOKR && primeiroOKR.okrs && primeiroOKR.okrs.length)) {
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

  if (tituloElement && segundaMeta && segundaMeta.objetivo) {
    tituloElement.textContent = `OBJETIVO: ${segundaMeta.objetivo}`;
  }

  if (!infoElement) {
    console.warn('updateSecondOKRCard: elemento comunicacao-info não encontrado.');
    return;
  }

  const spans = infoElement.querySelectorAll('span');
  if (spans.length >= 2) {
    const totalResultados = 1 + (segundoOKR && Array.isArray(segundoOKR.okrs) ? segundoOKR.okrs.length : 0);
    spans[0].textContent = `${totalResultados} Resultados Chaves`;
    const status = (segundaMeta && segundaMeta.concluido) ? 'Concluído' : 'Aberto';
    spans[1].textContent = status;
  }
}

// Atualizar terceiro card (TRABALHO EM EQUIPE) - Recolhido
function updateThirdOKRCard(savedMetas, savedOKRs) {
  const tituloElement = document.getElementById('equipe-titulo');
  const infoElement = document.getElementById('equipe-info');

  const terceiraMeta = savedMetas[2];
  const terceiroOKR = savedOKRs[2];

  if (tituloElement && terceiraMeta && terceiraMeta.objetivo) {
    tituloElement.textContent = `OBJETIVO: ${terceiraMeta.objetivo}`;
  }

  if (!infoElement) {
    console.warn('updateThirdOKRCard: elemento equipe-info não encontrado.');
    return;
  }

  const spans = infoElement.querySelectorAll('span');
  if (spans.length >= 2) {
    const totalResultados = 1 + (terceiroOKR && Array.isArray(terceiroOKR.okrs) ? terceiroOKR.okrs.length : 0);
    spans[0].textContent = `${totalResultados} Resultados Chaves`;
    const status = (terceiraMeta && terceiraMeta.concluido) ? 'Concluído' : 'Aberto';
    spans[1].textContent = status;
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