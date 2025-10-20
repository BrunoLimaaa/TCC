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

function darkenColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = (num >> 16) - percent;
  const g = ((num >> 8) & 0x00FF) - percent;
  const b = (num & 0x0000FF) - percent;
  return `rgb(${clamp(r)}, ${clamp(g)}, ${clamp(b)})`;
}

function clamp(val) {
  return Math.max(0, Math.min(255, val));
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
  const sairBtn = document.querySelector('.sidebar .logout');
  const destaqueItem = document.querySelector('#okrs-item'); // agora direto pelo id

  if (sidebar) sidebar.style.setProperty('background-color', color, 'important');
  if (destaqueItem) destaqueItem.style.setProperty('background-color', '#a3b39a', 'important');
  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
