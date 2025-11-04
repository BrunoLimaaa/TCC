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

function acessarOKRs() {
  alert("Você clicou em ACESSAR OKR'S!");
}

function acessarMetas() {
  alert("Você clicou em ACESSAR METAS!");
}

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
    const h = (hex || '').replace('#', '');
    const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h;
    const r = parseInt(full.slice(0,2) || 'db', 16);
    const g = parseInt(full.slice(2,4) || 'e6', 16);
    const b = parseInt(full.slice(4,6) || 'd5', 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.6;
  }

  // pequena função para escurecer uma cor hex em porcentagem
  function darken(hex, pct) {
    try {
      let h = (hex || '#000').replace('#','');
      if (h.length === 3) h = h.split('').map(c=>c+c).join('');
      const r = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(0,2),16) * (1 - pct/100))));
      const g = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(2,4),16) * (1 - pct/100))));
      const b = Math.max(0, Math.min(255, Math.floor(parseInt(h.slice(4,6),16) * (1 - pct/100))));
      return '#' + [r,g,b].map(n=>n.toString(16).padStart(2,'0')).join('');
    } catch(e) {
      return hex;
    }
  }

  const nav = document.querySelector('nav');
  if (nav) {
    nav.style.setProperty('background-color', sidebarColor, 'important');

    // encontra os botões de destaque: INICIO e OKR's
    const navItems = Array.from(nav.querySelectorAll('li, button'));
    const destaqueInicio = navItems.find(a =>
      a.textContent && a.textContent.trim().toUpperCase().includes('INICIO')
    );
    const destaqueOkrs = navItems.find(a =>
      a.textContent && a.textContent.trim().toUpperCase().includes("OKR")
    );

    const sairBtn = nav.querySelector('.logout-btn');

    // aplica cor padrão a todos exceto os destaques e o sair
    Array.from(nav.querySelectorAll('li, button')).forEach(a => {
      if (a === destaqueInicio || a === destaqueOkrs) return;
      if (a.classList && a.classList.contains('logout-btn')) return;
      a.style.setProperty('background-color', sidebarColor, 'important');
      a.style.color = isDark(sidebarColor) ? '#000' : '#000';
      a.style.fontWeight = '400';
    });

    // destaque e botão sair usam mesma cor do botão "ACESSAR"
    const highlightColor = accessBtnColor || '#a9b6af';
    const highlightText = isDark(highlightColor) ? '#fff' : '#000';
    if (destaqueInicio) {
      destaqueInicio.style.setProperty('background-color', highlightColor, 'important');
      destaqueInicio.style.setProperty('color', highlightText, 'important');
      destaqueInicio.style.setProperty('font-weight', '700', 'important');

      // ajustar "parte mais clara" (ícone/caixa interna) para um tom UM POUCO MAIS ESCURO do destaque
      const iconInside = destaqueInicio.querySelector('i, svg, .fa, .icon, span');
      if (iconInside) {
        const darker = darken(highlightColor, 12); // escurece 12%
        const wrapper = iconInside.closest('span') || iconInside.parentElement || iconInside;
        wrapper.style.setProperty('background-color', darker, 'important');
        wrapper.style.setProperty('color', isDark(darker) ? '#fff' : '#000', 'important');
      }
    }
    if (destaqueOkrs) {
      destaqueOkrs.style.setProperty('background-color', highlightColor, 'important');
      destaqueOkrs.style.setProperty('color', highlightText, 'important');
      destaqueOkrs.style.setProperty('font-weight', '700', 'important');
    }
    if (sairBtn) {
      sairBtn.style.setProperty('background-color', highlightColor, 'important');
      sairBtn.style.setProperty('color', highlightText, 'important');
      sairBtn.style.setProperty('font-weight', '700', 'important');
    }
  }

  const themedEls = document.querySelectorAll('main .rounded-xl, main .card-verde, main .card-upload, main .chart-box, main section');
  themedEls.forEach(el => {
    if (el.closest && el.closest('nav')) return;
    el.style.setProperty('background-color', cardColor, 'important');
    el.style.color = isDark(cardColor) ? '#ffffff' : '#000000';
  });

  Array.from(document.querySelectorAll('button, a')).forEach(btn => {
    if (!btn.textContent) return;
    if (btn.closest && btn.closest('nav')) return;
    if (btn.textContent.trim().toUpperCase().includes('ACESSAR')) {
      btn.style.setProperty('background-color', accessBtnColor, 'important');
      btn.style.color = isDark(accessBtnColor) ? '#ffffff' : '#000000';
      btn.style.fontWeight = '600';
    }
  });
}

window.addEventListener('DOMContentLoaded', applyThemeColor);
window.addEventListener('DOMContentLoaded', () => {
  applyThemeColor();

  async function showLoggedUser() {
    const API_BASE = "http://localhost:4000";
    const token = localStorage.getItem('token');
    const nameEl = document.getElementById('userName');
    const roleEl = document.getElementById('userRole');

    if (!nameEl) return;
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

  // 🚀 CHAMA A FUNÇÃO AQUI
  showLoggedUser();

  // 🔹 BOTÃO DE SAIR - REDIRECIONA PARA index.html
  const logoutBtn = document.querySelector('.logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
      localStorage.removeItem('token');
      localStorage.removeItem('usuario');
      window.location.href = 'index.html';
    });
  }
});

// Criar gráfico de barras
document.addEventListener('DOMContentLoaded', function() {
  const ctx = document.getElementById('graficoMetas').getContext('2d');
  
  // Dados de exemplo - você pode substituir por dados reais do seu sistema
  const metaTotal = 10;
  const atingido = 7;
  const restante = metaTotal - atingido;

  new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['Progresso de Metas'],
      datasets: [
        {
          label: 'CSVs Enviados',
          data: [atingido],
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderColor: 'rgba(34, 197, 94, 1)',
          borderWidth: 2
        },
        {
          label: 'Meta Total',
          data: [metaTotal],
          backgroundColor: 'rgba(239, 68, 68, 0.6)',
          borderColor: 'rgba(239, 68, 68, 1)',
          borderWidth: 2
        }
      ]
    },
    options: {
      animation: { duration: 800 },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Quantidade de CSVs'
          }
        }
      },
      plugins: {
        title: {
          display: true,
          text: `Progresso de CSVs: ${atingido}/${metaTotal}`,
          font: { size: 16 }
        },
        legend: {
          position: 'bottom'
        }
      }
    }
  });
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
// expõe para uso no console ou de outros scripts
window.setThemeColor = setThemeColor;