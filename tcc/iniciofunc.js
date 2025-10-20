document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector(".sidebar");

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
    // Mantém o destaque sempre cinza e arredondado
    if (destaque) {
      destaque.style.setProperty('background-color', '#a9b6af', 'important');
      destaque.style.setProperty('border-radius', '0.75rem', 'important');
    }
    // Mantém o botão SAIR sempre verde
    if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
  }

  // Pega cor do localStorage (use 'themeColor' para compatibilidade com outras páginas)
  const savedColor = localStorage.getItem("themeColor");
  applyThemeColor(savedColor);

  // Se você tiver botões de troca de cor em outra página:
  const colorButtons = document.querySelectorAll(".theme-button");
  colorButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const selectedColor = btn.dataset.color;
      localStorage.setItem("themeColor", selectedColor);
      applyThemeColor(selectedColor);
    });
  });
});
