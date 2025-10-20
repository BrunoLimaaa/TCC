const colorButtons = document.querySelectorAll('.rounded-full');
const sidebar = document.querySelector('nav');
const sairBtn = document.querySelector('button');

const colorMap = {
  'rgb(252, 228, 66)': '#fce442',      // amarelo
  'rgb(28, 92, 140)': '#1c5c8c',      // azul
  'rgb(212, 83, 78)': '#d4534e',      // vermelho
  'rgb(230, 237, 223)': '#e6eddf'     // verde
};

colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const bgColor = getComputedStyle(button).backgroundColor;
    const hexColor = colorMap[bgColor];

    if (hexColor) {
      sidebar.style.backgroundColor = hexColor;
      sairBtn.style.backgroundColor = darkenColor(hexColor, 20);
      setThemeColor(hexColor);
    }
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
function setThemeColor(color) {
    localStorage.setItem('themeColor', color);
    applyThemeColor();
}

function applyThemeColor() {
    const color = localStorage.getItem('themeColor');
    if (!color) return;
    document.querySelector('nav').style.backgroundColor = color.startsWith('#') ? color : '';
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
