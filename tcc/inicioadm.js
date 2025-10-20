function acessarOKRs() {
  alert("Você clicou em ACESSAR OKR'S!");
}

function acessarMetas() {
  alert("Você clicou em ACESSAR METAS!");
}

function applyThemeColor() {
  let color = localStorage.getItem('themeColor');
  if (!color) return;

  // Mapeia nomes do Tailwind para hex
  const tailwindColors = {
    'yellow-300': '#fde047',
    '#fde047': '#fde047',
    '#1e237a': '#1e237a',
    '#b04f4f': '#b04f4f',
    '#355a3f': '#355a3f'
  };
  if (tailwindColors[color]) color = tailwindColors[color];

  const nav = document.querySelector('nav');
  // Seleciona o item de destaque (INICIO)
  const destaque = Array.from(document.querySelectorAll('nav li')).find(li =>
    li.textContent.trim().includes('INICIO')
  );
  // Seleciona o botão SAIR
  const sairBtn = Array.from(document.querySelectorAll('nav button')).find(btn =>
    btn.textContent.trim().includes('SAIR')
  );

  // Aplica cor só na barra lateral
  if (nav) nav.style.setProperty('background-color', color, 'important');
  // Mantém o destaque sempre cinza
  if (destaque) destaque.style.setProperty('background-color', '#a9b6af', 'important');
  // Mantém o botão SAIR sempre verde
  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
