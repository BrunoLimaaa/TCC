// Seleciona elementos da sidebar
const sidebar = document.querySelector('.sidebar');
const destaqueBtn = document.querySelector('.sidebar button.active'); // botão GERENCIAMENTO DE METAS E OKR'S
const sairBtn = document.querySelector('.logout'); // botão SAIR

// Função que aplica a cor da sidebar
function applySidebarColor() {
  const sidebar = document.querySelector('.sidebar');
  const destaqueBtn = document.querySelector('.sidebar button.active');
  const sairBtn = document.querySelector('.logout');
  const savedColor = localStorage.getItem('sidebarColor');
  if (sidebar) {
    sidebar.style.backgroundColor = savedColor || '#b7c6bb'; // cor padrão se não houver no localStorage

    // mantém o botão ativo em destaque
    if (destaqueBtn) {
      destaqueBtn.style.backgroundColor = '#a9b6af';
      destaqueBtn.style.color = '#fff';
      destaqueBtn.style.fontWeight = '600';
    }

    // mantém o botão SAIR em destaque
    if (sairBtn) {
      sairBtn.style.backgroundColor = '#6a8a74';
    }
  }
}

// Função para aplicar a cor do tema
function applyThemeColor() {
  let color = localStorage.getItem('themeColor');
  if (!color) color = '#b7c6bb'; // cor padrão

  // Mapeia nomes do Tailwind para hex
  const tailwindColors = {
    'yellow-300': '#fde047',
    '#fde047': '#fde047',
    '#1e237a': '#1e237a',
    '#b04f4f': '#b04f4f',
    '#355a3f': '#355a3f'
  };
  if (tailwindColors[color]) color = tailwindColors[color];

  const sidebar = document.querySelector('.sidebar');
  const destaqueBtn = document.querySelector('.sidebar button.active'); // GERENCIAMENTO DE METAS E OKR'S
  const sairBtn = document.querySelector('.sidebar .logout');
  const allSidebarBtns = document.querySelectorAll('.sidebar ul li button');

  // Aplica cor na sidebar
  if (sidebar) sidebar.style.setProperty('background-color', color, 'important');

  // Todos os botões da sidebar recebem a cor do tema, exceto o ativo
  allSidebarBtns.forEach(btn => {
    if (btn !== destaqueBtn) {
      btn.style.setProperty('background-color', color, 'important');
      btn.style.setProperty('color', '#000', 'important'); // fonte preta
      btn.style.setProperty('font-weight', 'normal', 'important');
    }
  });

  // Mantém o botão GERENCIAMENTO DE METAS E OKR'S sempre em destaque
  if (destaqueBtn) {
    destaqueBtn.style.setProperty('background-color', '#a9b6af', 'important');
    destaqueBtn.style.setProperty('color', '#000', 'important'); // fonte branca
    destaqueBtn.style.setProperty('font-weight', '600', 'important');
  }

  // Mantém o botão SAIR sempre verde
  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
}

// Permite trocar a cor via função
function setSidebarColor(color) {
  localStorage.setItem('themeColor', color);
  applyThemeColor();
}

// Executa ao carregar a página
window.addEventListener('DOMContentLoaded', applyThemeColor);

// Função de redirecionamento
function redirect(url) {
  window.location.href = url;
}