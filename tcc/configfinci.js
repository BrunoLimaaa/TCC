const colorButtons = document.querySelectorAll('.color-btn');

colorButtons.forEach(button => {
  button.addEventListener('click', () => {
    const hexColor = button.getAttribute('data-color');
    if (hexColor) {
      localStorage.setItem('themeColor', hexColor);
      applyThemeColor();
    }
  });
});

function applyThemeColor() {
  let color = localStorage.getItem('themeColor');
  if (!color) return;

  const nav = document.querySelector('nav');
  if (nav) {
    nav.style.setProperty('background-color', color, 'important');
    const destaque = nav.querySelector('.bg-[#a9b6af]');
    if (destaque) destaque.style.setProperty('background-color', '#a9b6af', 'important');
  }
  const sairBtn = document.querySelector('.logout-btn');
  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
