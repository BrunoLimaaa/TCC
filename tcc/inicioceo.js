// Função que aplica a cor da sidebar
function applyThemeColor() {
  let color = localStorage.getItem('themeColor');
  if (!color) color = '#dbe6d5';

  const nav = document.querySelector('nav.sidebar');
  if (!nav) return;

  // Aplica cor na sidebar
  nav.style.setProperty('background-color', color, 'important');

  // Seleciona o link de destaque (INICIO)
  const destaque = Array.from(nav.querySelectorAll('a')).find(a =>
    a.textContent.trim().toUpperCase().includes('INICIO')
  );
  // Seleciona o botão SAIR
  const sairBtn = nav.querySelector('.logout-btn');

  // Mantém o destaque sempre cinza
  if (destaque) destaque.style.setProperty('background-color', '#a9b6af', 'important');
  // Mantém o botão SAIR sempre verde
  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');

  // Outros links da sidebar recebem a cor salva
  nav.querySelectorAll('a').forEach(a => {
    if (a !== destaque) {
      a.style.setProperty('background-color', color, 'important');
      a.style.color = '#000';
      a.style.fontWeight = '400';
    }
  });
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
