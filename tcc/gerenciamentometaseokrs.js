// ================= Sidebar =================
const sidebar = document.querySelector('.sidebar');
const destaqueBtn = document.querySelector('.sidebar button.active'); // GERENCIAMENTO DE METAS E OKR'S
const sairBtn = document.querySelector('.logout'); // botão SAIR
const allSidebarBtns = document.querySelectorAll('.sidebar ul li button');
const cors = require("cors");
app.use(cors());

// ========== Excluir CSV ==========
app.post("/delete-csv", (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ erro: "Nome do arquivo não informado." });

  const filePath = path.join(uploadDir, nome);
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ erro: "Arquivo não encontrado no servidor." });
  }

  try {
    // Remove arquivo físico
    fs.unlinkSync(filePath);

    // Remove registro do banco
    db.run("DELETE FROM arquivos_csv WHERE nome = ?", [nome], (err) => {
      if (err) {
        console.error("Erro ao excluir no banco:", err.message);
        return res.status(500).json({ erro: "Erro ao excluir no banco." });
      }

      console.log(`🗑️ Arquivo ${nome} excluído com sucesso.`);
      res.json({ mensagem: `Arquivo ${nome} excluído com sucesso.` });
    });
  } catch (err) {
    res.status(500).json({ erro: "Erro ao excluir arquivo: " + err.message });
  }
});

function applySidebarColor() {
  const savedColor = localStorage.getItem('sidebarColor') || '#b7c6bb';
  if (sidebar) sidebar.style.backgroundColor = savedColor;

  if (destaqueBtn) {
    destaqueBtn.style.backgroundColor = '#a9b6af';
    destaqueBtn.style.color = '#000';
    destaqueBtn.style.fontWeight = '600';
  }

  if (sairBtn) {
    sairBtn.style.backgroundColor = '#6a8a74';
  }
}

function applyThemeColor() {
  let color = localStorage.getItem('themeColor') || '#b7c6bb';
  const tailwindColors = {
    'yellow-300': '#fde047',
    '#fde047': '#fde047',
    '#1e237a': '#1e237a',
    '#b04f4f': '#b04f4f',
    '#355a3f': '#355a3f'
  };
  if (tailwindColors[color]) color = tailwindColors[color];

  if (sidebar) sidebar.style.setProperty('background-color', color, 'important');

  allSidebarBtns.forEach(btn => {
    if (btn !== destaqueBtn) {
      btn.style.setProperty('background-color', color, 'important');
      btn.style.setProperty('color', '#000', 'important');
      btn.style.setProperty('font-weight', 'normal', 'important');
    }
  });

  if (destaqueBtn) {
    destaqueBtn.style.setProperty('background-color', '#a9b6af', 'important');
    destaqueBtn.style.setProperty('color', '#000', 'important');
    destaqueBtn.style.setProperty('font-weight', '600', 'important');
  }

  if (sairBtn) sairBtn.style.setProperty('background-color', '#6a8a74', 'important');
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
  applyThemeColor();
});
