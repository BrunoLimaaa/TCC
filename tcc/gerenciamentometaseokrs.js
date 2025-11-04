(function(){
// ================= Sidebar =================
const sidebar = document.querySelector('.sidebar');
// destaqueBtn removido — vamos detectar o botão pelo texto dele em runtime
const sairBtn = document.querySelector('.logout-btn');
const allSidebarBtns = document.querySelectorAll('.sidebar ul li button');

function applySidebarColor() {
  // delega para a função que já aplica cor apenas na sidebar
  applySidebarFromThemeColor();
}

function applyThemeColor() {
  // Antes esta função mudava TODO o layout. Agora delega apenas à função
  // que altera exclusivamente a sidebar, para garantir que o resto da página
  // permaneça com fundo branco.
  applySidebarFromThemeColor();
}

function setSidebarColor(color) {
  localStorage.setItem('themeColor', color);
  applyThemeColor();
}

function redirect(url) {
  window.location.href = url;
}

// ================= CSV e Gráficos =================
let lastCsvFile = null;

function setupCsvInput(inputId, nameId) {
  const input = document.getElementById(inputId);
  const nameSpan = document.getElementById(nameId);
  if (!input) return;

  input.addEventListener("change", function() {
    if (this.files.length > 0) {
      lastCsvFile = this.files[0];
      nameSpan.textContent = this.files[0].name;
    } else {
      nameSpan.textContent = "";
      lastCsvFile = null;
    }
  });
}

setupCsvInput("fileInput","fileName1");
setupCsvInput("fileInput2","fileName2");

function clearCsv(inputId, nameId) {
  document.getElementById(inputId).value = "";
  document.getElementById(nameId).textContent = "";
  lastCsvFile = null;
  document.getElementById("chartsArea").innerHTML = "";
  document.getElementById("percentValue").innerText = "0%";
}

function processCsv(file, selectedTypes) {
  const reader = new FileReader();
  reader.onload = function(e) {
    const text = e.target.result.trim();
    if (!text) return alert("Arquivo CSV vazio!");

    const rows = text.split("\n").map(r => r.split(","));
    const labels = rows.slice(1).map(r => r[0]);
    const values = rows.slice(1).map(r => parseFloat(r[1] || 0));

    const meta = parseFloat(document.getElementById("metaValue").innerText) || 2000;
    const total = values.reduce((a, b) => a + b, 0);
    const percent = ((total / meta) * 100).toFixed(2);
    document.getElementById("percentValue").innerText = percent + "%";

    const chartsArea = document.getElementById("chartsArea");
    chartsArea.innerHTML = "";

    selectedTypes.forEach(type => {
      const canvas = document.createElement("canvas");
      chartsArea.appendChild(canvas);

      let chartData = {};
      if (type === "pie" || type === "doughnut") {
        chartData = {
          labels: ["Atingido", "Restante"],
          datasets: [{ data: [total, Math.max(meta - total, 0)], backgroundColor: ["#4caf50", "#f44336"] }]
        };
      } else {
        chartData = {
          labels: labels,
          datasets: [{ label: "Valores", data: values, backgroundColor: "rgba(54,162,235,0.6)" }]
        };
      }

      new Chart(canvas, { type, data: chartData });
    });
  };
  reader.readAsText(file);
}

// Botão criar gráfico
document.getElementById("createChartBtn").addEventListener("click", function(){
  if(!lastCsvFile){
    alert("Selecione um arquivo CSV antes!");
    return;
  }
  const selectedTypes = Array.from(document.querySelectorAll(".chart-type:checked")).map(el => el.value);
  if(selectedTypes.length===0){
    alert("Selecione pelo menos um tipo de gráfico!");
    return;
  }
  processCsv(lastCsvFile, selectedTypes);
});

// ================= Inicialização =================
window.addEventListener('DOMContentLoaded', () => {
  protegerPagina();
  applySidebarFromThemeColor(); // apenas a sidebar receberá a cor
});

// ====== Protege a página ======
function protegerPagina() {
  const token = localStorage.getItem('token');
  if (!token) {
    window.location.href = 'index.html';
  }
}

// Mapeamento: cor selecionada (original) -> tonalidade dos cards/sidebar
const cardMap = {
  '#fce442': '#FFF6B3',
  '#1c5c8c': '#AEB4F5',
  '#d4534e': '#E8BAB9',
  '#e6eddf': '#e6eddf'
};

// Apenas atualiza a sidebar e os botões dentro dela (não altera cards nem o restante da página)
function applySidebarFromThemeColor() {
  const original = (localStorage.getItem('themeColor') || '#b7c6bb').toLowerCase();
  const cardMap = {
    '#fce442': '#FFF6B3',
    '#1c5c8c': '#AEB4F5',
    '#d4534e': '#E8BAB9',
    '#e6eddf': '#e6eddf'
  };
  const tone = cardMap[original] || original;

  if (sidebar) {
    sidebar.style.setProperty('background-color', tone, 'important');
  }

  const sidebarButtons = document.querySelectorAll('.sidebar button, .sidebar a');
  sidebarButtons.forEach(btn => {
    const text = (btn.textContent || '').trim().toUpperCase();

    // Botão específico de GERENCIAMENTO DE METAS E OKR'S recebe destaque
    const isGerenciamento = text.includes('GERENCIAMENTO') && text.includes('METAS');

    if (isGerenciamento) {
      btn.style.setProperty('background-color', '#a9b6af', 'important');
      btn.style.setProperty('color', '#000', 'important');
      btn.style.setProperty('font-weight', '600', 'important');
      btn.style.setProperty('border-radius', '0.75rem', 'important');
      return;
    }

    // logout mantém tom escuro
    if (btn.classList.contains('logout') || btn.classList.contains('logout-btn')) {
      btn.style.setProperty('background-color', '#6a8a74', 'important');
      btn.style.setProperty('color', '#fff', 'important');
      btn.style.setProperty('font-weight', '600', 'important');
      return;
    }
    // botões normais seguem o tom escolhido
    btn.style.setProperty('background-color', tone, 'important');
    btn.style.setProperty('color', '#000', 'important');
    btn.style.setProperty('font-weight', '400', 'important');
  });
}

// Substitui handlers antigos por um handler seguro que apenas afeta a sidebar.
// Seleciona todos os elementos com data-color para serem botões de cor.
const colorButtons = document.querySelectorAll('[data-color]');
if (colorButtons && colorButtons.length) {
  colorButtons.forEach(button => {
    button.addEventListener('click', () => {
      const hexColor = button.dataset.color;
      if (hexColor) {
        localStorage.setItem('themeColor', hexColor);
        applySidebarFromThemeColor();
      }
    });
  });
}

// Garante que no carregamento apenas a sidebar receba o tema
window.addEventListener('DOMContentLoaded', () => {
  applySidebarFromThemeColor();
  // NÃO aplicar tema a outros elementos aqui
});
})();
