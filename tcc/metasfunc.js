const pizzaElem = document.getElementById('graficoPizza');
if (pizzaElem) {
  const pizzaCtx = pizzaElem.getContext('2d');
  new Chart(pizzaCtx, {
    type: 'doughnut',
    data: {
      labels: ['Concluído', 'Restante'],
      datasets: [{
        data: [80, 20],
        backgroundColor: ['#27ae60', '#ecf0f1']
      }]
    }
  });
}

const linhaElem = document.getElementById('graficoLinha');
if (linhaElem) {
  const linhaCtx = linhaElem.getContext('2d');
  new Chart(linhaCtx, {
    type: 'line',
    data: {
      labels: ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'],
      datasets: [{
        label: 'Progresso',
        data: [10, 20, 35, 50, 65, 80],
        borderColor: '#2980b9',
        fill: false
      }]
    }
  });
}

const barraElem = document.getElementById('graficoBarra');
if (barraElem) {
  const barraCtx = barraElem.getContext('2d');
  new Chart(barraCtx, {
    type: 'bar',
    data: {
      labels: ['Meta 1', 'Meta 2', 'Meta 3'],
      datasets: [{
        label: 'Progresso',
        data: [70, 85, 60],
        backgroundColor: ['#8e44ad', '#e67e22', '#16a085']
      }]
    }
  });
}

// --- Sidebar Theme ---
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

  // Mantém o botão METAS sempre em destaque e arredondado
  if (sidebar) {
    const metasLi = Array.from(sidebar.querySelectorAll('li')).find(li =>
      li.textContent.trim().toUpperCase().includes('METAS')
    );
    if (metasLi) {
      metasLi.style.backgroundColor = '#a9b6af';
      metasLi.style.borderRadius = '0.75rem';
      const metasBtn = metasLi.querySelector('button, a');
      if (metasBtn) {
        metasBtn.style.backgroundColor = 'transparent';
        metasBtn.style.color = '#000';
        metasBtn.style.fontWeight = '600';
      }
    }

    // Mantém o botão SAIR sempre verde
    const sairBtn = sidebar.querySelector('.logout');
    if (sairBtn) sairBtn.style.backgroundColor = '#6a8a74';
  }
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
