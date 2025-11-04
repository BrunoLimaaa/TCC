async function showLoggedUser() {
  const API_BASE = "http://localhost:4000"; // altere se usar outro host
  const token = localStorage.getItem('token');
  const nameEl = document.getElementById('userName');
  const roleEl = document.getElementById('userRole');

  if (!nameEl) return; // se a página não tiver o campo, ignora
  if (!token) {
    nameEl.textContent = 'Visitante';
    if (roleEl) roleEl.textContent = 'Sem cargo';
    return;
  }

  const payload = parseJwt(token);
  if (!payload || !payload.id) {
    console.warn('Token inválido ou sem ID');
    localStorage.removeItem('token');
    window.location.href = 'index.html';
    return;
  }

  try {
    // busca dados do usuário pelo ID contido no token
    const res = await fetch(`${API_BASE}/usuario/${payload.id}`);
    if (!res.ok) {
      console.warn('Falha ao buscar usuário:', res.status);
      localStorage.removeItem('token');
      window.location.href = 'index.html';
      return;
    }
    const user = await res.json();
    if (user && user.nome) nameEl.textContent = user.nome;
    if (user && user.cargo && roleEl) roleEl.textContent = user.cargo;
  } catch (err) {
    console.error('Erro ao buscar usuário:', err);
  }
}

// Função auxiliar para decodificar o JWT (sem precisar de backend)
function parseJwt(token) {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (e) {
    console.error('Erro ao decodificar JWT:', e);
    return null;
  }
}

// Função que aplica a cor da sidebar e dos cards
function applyThemeColor() {
  const original = (localStorage.getItem('themeColor') || '#dbe6d5').toLowerCase();

  const cardMap = {
    '#fce442': '#FFF6B3',
    '#1c5c8c': '#AEB4F5',
    '#d4534e': '#E8BAB9',
    '#e6eddf': '#e6eddf'
  };

  const cardColor = cardMap[original] || original;
  const sidebarColor = cardColor;
  const accessBtnColor = original;

  function isDark(hex) {
    const h = (hex || '').replace('#','');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const r = parseInt(full.slice(0,2) || 'db', 16);
    const g = parseInt(full.slice(2,4) || 'e6', 16);
    const b = parseInt(full.slice(4,6) || 'd5', 16);
    const luminance = (0.299*r + 0.587*g + 0.114*b) / 255;
    return luminance < 0.6;
  }

  function darken(hex, pct) {
    try {
      let h = (hex || '#000').replace('#','');
      if (h.length === 3) h = h.split('').map(c=>c+c).join('');
      const r = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(0,2),16) * (1 - pct/100))));
      const g = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(2,4),16) * (1 - pct/100))));
      const b = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(4,6),16) * (1 - pct/100))));
      return '#' + [r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');
    } catch(e) { return hex; }
  }

  const nav = document.querySelector('.sidebar');
  if (nav) {
    nav.style.setProperty('background-color', sidebarColor, 'important');

    const destaque = Array.from(nav.querySelectorAll('a, button')).find(a =>
      a.textContent && a.textContent.trim().toUpperCase().includes('INICIO')
    );
    const sairBtn = nav.querySelector('.logout-btn');

    Array.from(nav.querySelectorAll('a, button')).forEach(a => {
      if (a === destaque) return;
      if (a.classList && a.classList.contains('logout-btn')) return;
      a.style.setProperty('background-color', sidebarColor, 'important');
      a.style.setProperty('color', isDark(sidebarColor) ? '#000' : '#000', 'important');
      a.style.fontWeight = '400';
    });

    // destaque e botão sair usam mesma cor do botão "ACESSAR"
    const highlightColor = accessBtnColor || '#a9b6af';
    const highlightText = isDark(highlightColor) ? '#fff' : '#000';
    if (destaque) {
      destaque.style.setProperty('background-color', highlightColor, 'important');
      destaque.style.setProperty('color', highlightText, 'important');
      destaque.style.setProperty('font-weight', '600', 'important');

      // parte interna (ícone/quadrado) deve ficar um pouco mais escura que o destaque
      const iconInside = destaque.querySelector('i, svg, .fa, .icon, span');
      if (iconInside) {
        const darker = darken(highlightColor, 12);
        const wrapper = iconInside.closest('span') || iconInside.parentElement || iconInside;
        wrapper.style.setProperty('background-color', darker, 'important');
        wrapper.style.setProperty('color', isDark(darker) ? '#fff' : '#000', 'important');
      }
    }
    if (sairBtn) {
      sairBtn.style.setProperty('background-color', highlightColor, 'important');
      sairBtn.style.setProperty('color', highlightText, 'important');
      sairBtn.style.setProperty('font-weight', '600', 'important');
    }
  }

  // Aplica cor nos cards / blocos principais
  const targets = document.querySelectorAll('.rounded-xl, .card, .card-text-center, .card-container');
  targets.forEach(el => {
    if (el.closest && el.closest('.sidebar')) return;
    el.style.setProperty('background-color', cardColor, 'important');
    el.style.color = isDark(cardColor) ? '#ffffff' : '#000000';
  });

  // "ACESSAR" usa a cor original (antiga sidebar). Não altera botões dentro da sidebar.
  Array.from(document.querySelectorAll('button, a')).forEach(btn => {
    if (!btn.textContent) return;
    if (btn.closest && btn.closest('.sidebar')) return;
    if (btn.textContent.trim().toUpperCase().includes('ACESSAR')) {
      btn.style.setProperty('background-color', accessBtnColor, 'important');
      btn.style.color = isDark(accessBtnColor) ? '#ffffff' : '#000000';
      btn.style.fontWeight = '600';
    }
  });
}

// Executa ao carregar a página
window.addEventListener('DOMContentLoaded', () => {
  applyThemeColor();
  showLoggedUser();
});

// Criar gráfico de barras para CEO
document.addEventListener('DOMContentLoaded', function() {
  const canvas = document.getElementById('graficoMetasCEO');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  
  // Dados de exemplo para visão do CEO (dados agregados da empresa)
  const departamentos = ['Vendas', 'Marketing', 'TI', 'RH', 'Financeiro'];
  const metas = [15, 12, 20, 8, 10];
  const atingido = [12, 9, 18, 6, 8];

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: departamentos,
      datasets: [
        {
          label: 'Meta do Departamento',
          data: metas,
          backgroundColor: 'rgba(239, 68, 68, 0.6)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 2
        },
        {
          label: 'CSVs Entregues',
          data: atingido,
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderColor: 'rgba(34, 197, 94, 1)',
          borderWidth: 2
        }
      ]
    },
    options: {
      animation: { duration: 800 },
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Quantidade de CSVs' }
        },
        x: {
          title: { display: true, text: 'Departamentos' }
        }
      },
      plugins: {
        title: {
          display: true,
          text: 'Visão Geral da Empresa - Metas por Departamento',
          font: { size: 16 }
        },
        legend: { position: 'bottom' },
        tooltip: {
          callbacks: {
            afterLabel: function(context) {
              const datasetIndex = context.datasetIndex;
              const dataIndex = context.dataIndex;
              if (datasetIndex === 1) {
                const percentual = (atingido[dataIndex] / metas[dataIndex] * 100).toFixed(1);
                return `Percentual: ${percentual}%`;
              }
              return '';
            }
          }
        }
      }
    }
  });
});

// ====== Função de logout ======
function logout() {
  localStorage.removeItem('token'); // apaga o token salvo
  window.location.href = 'index.html'; // volta para a tela de login
}

// ====== Protege a página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
  }
}

// Proteção + bind logout (executa ao carregar)
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) logoutBtn.addEventListener('click', logout);
});

// Atualiza automaticamente quando outra aba altera localStorage
window.addEventListener('storage', (e) => {
  if (e.key === 'themeColor') {
    applyThemeColor();
  }
});

// Função para alterar o tema no mesmo documento e salvar no localStorage
function setThemeColor(color) {
  if (!color) return;
  localStorage.setItem('themeColor', color);
  applyThemeColor();
}
window.setThemeColor = setThemeColor;


