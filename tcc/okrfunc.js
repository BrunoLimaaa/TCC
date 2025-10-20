const exitBtn = document.getElementById("exit-btn");
if (exitBtn) {
  exitBtn.addEventListener("click", () => {
    alert("Você clicou em sair!");
  });
}

const notificationBtn = document.getElementById("notification-btn");
if (notificationBtn) {
  notificationBtn.addEventListener("click", () => {
    alert("Você tem novas notificações!");
  });
}

function applyThemeColor() {
  let color = localStorage.getItem('themeColor');
  if (!color) return;

  const tailwindColors = {
    'yellow-300': '#fde047',
    '#fde047': '#fde047',
    '#1e237a': '#1e237a',
    '#b04f4f': '#b04f4f',
    '#355a3f': '#355a3f'
  };
  if (tailwindColors[color]) color = tailwindColors[color];

  const sidebar = document.querySelector('.sidebar');
  if (sidebar) sidebar.style.backgroundColor = color;

  // Botão OKR'S destacado: quadrado com bordas arredondadas no <li>
  if (sidebar) {
    const okrsLi = Array.from(sidebar.querySelectorAll('li')).find(li =>
      li.textContent.trim().toUpperCase().includes("OKR'S")
    );
    if (okrsLi) {
      okrsLi.style.backgroundColor = '#a9b6af';
      okrsLi.style.borderRadius = '0.375rem';
      okrsLi.style.padding = '0.5rem 1rem';
      // Estiliza o botão OKR'S dentro do <li>
      const okrsBtn = okrsLi.querySelector('button.active');
      if (okrsBtn) {
        okrsBtn.style.backgroundColor = 'transparent';
        okrsBtn.style.color = '#000';
        okrsBtn.style.fontWeight = '600';
        okrsBtn.style.borderRadius = '0.375rem';
        okrsBtn.style.padding = '0';
      }
      // Estiliza o ícone dentro do <li>
      const okrsIcon = okrsLi.querySelector('i');
      if (okrsIcon) {
        okrsIcon.style.color = '#000';
      }
    }
    // Botão SAIR sempre verde, texto branco, padding e borda-radius
    const sairBtn = sidebar.querySelector('.logout');
    if (sairBtn) {
      sairBtn.style.backgroundColor = '#6a8a74';
      sairBtn.style.color = '#fff';
      sairBtn.style.fontWeight = '600';
      sairBtn.style.borderRadius = '0.375rem';
      sairBtn.style.padding = '0.5rem 1rem';
      sairBtn.style.display = 'inline-flex';
      sairBtn.style.alignItems = 'center';
      sairBtn.style.gap = '0.5rem';
      sairBtn.style.position = 'absolute';
      sairBtn.style.left = '1rem';
      sairBtn.style.bottom = '1rem';
    }
  }
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
