// Seleciona apenas os botões de cor dentro da seção de cores
const colorButtons = document.querySelectorAll('[data-color]');
const sidebar = document.querySelector('.sidebar');
const sairBtn = document.querySelector('.logout');

// Aplica cor na sidebar e nos botões
function applyTheme(hexColor) {
  // Sidebar
  sidebar.style.backgroundColor = hexColor;

  // Botões exceto CONFIGURAÇÕES
  document.querySelectorAll('.sidebar button').forEach(btn => {
    const text = btn.textContent.trim().toUpperCase();
    if (!text.includes('CONFIGURAÇÕES') && !btn.classList.contains('logout')) {
      btn.style.backgroundColor = hexColor;
      btn.style.color = '#000';
      btn.style.fontWeight = '400';
    }
  });

  // Botão CONFIGURAÇÕES destacado
  const configBtn = Array.from(document.querySelectorAll('.sidebar button'))
    .find(btn => btn.textContent.trim().toUpperCase().includes('CONFIGURAÇÕES'));
  if (configBtn) {
    configBtn.style.backgroundColor = '#a9b6af';
    configBtn.style.color = '#000';
    configBtn.style.fontWeight = '600';
    configBtn.style.borderRadius = '0.75rem';
  }

  // Botão SAIR
  if (sairBtn) {
    sairBtn.style.backgroundColor = '#6a8a74';
    sairBtn.style.color = '#fff';
    sairBtn.style.fontWeight = '600';
  }
}

// Evento de clique nos botões de cor
colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const hexColor = button.dataset.color;
    if (hexColor) {
      localStorage.setItem('themeColor', hexColor); // <-- troque para themeColor
      localStorage.setItem('sidebarColor', hexColor); // opcional, se usado em outro lugar
      applyTheme(hexColor);
    }
  });
});

// Aplica cor salva no carregamento
window.addEventListener('DOMContentLoaded', () => {
  const savedColor = localStorage.getItem('themeColor') || '#e6ebd9'; // <-- troque para themeColor
  applyTheme(savedColor);
});
