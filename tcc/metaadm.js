const colorButtons = document.querySelectorAll('.rounded-full');

const colorMap = {
  'rgb(253, 224, 71)': '#fde047',
  'rgb(30, 35, 122)': '#1e237a',
  'rgb(176, 79, 79)': '#b04f4f',
  'rgb(53, 90, 63)': '#355a3f'
};

colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const bgColor = getComputedStyle(button).backgroundColor;
    const hexColor = colorMap[bgColor];
    if (hexColor) {
      localStorage.setItem('themeColor', hexColor);
      applyThemeColor();
    }
  });
});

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
  const destaqueBtn = document.querySelector('.sidebar .nav-link.active button');
  const sairBtn = document.querySelector('.btn-sair');
  const allSidebarBtns = document.querySelectorAll('.sidebar .nav-link button');

  // Aplica cor na sidebar
  if (sidebar) sidebar.style.setProperty('background-color', color, 'important');

  // Todos os botões da sidebar recebem a cor do tema, exceto o ativo
  allSidebarBtns.forEach(btn => {
    if (btn !== destaqueBtn) {
      btn.style.setProperty('background-color', color, 'important');
      btn.style.setProperty('color', '#000', 'important');
      btn.style.setProperty('font-weight', 'normal', 'important');
    }
  });

  // Mantém o botão METAS sempre em destaque
  if (destaqueBtn) {
    destaqueBtn.style.setProperty('background-color', '#a9b6af', 'important');
    destaqueBtn.style.setProperty('color', '#fff', 'important');
    destaqueBtn.style.setProperty('font-weight', '600', 'important');
  }

  // Mantém o botão SAIR sempre verde
  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
