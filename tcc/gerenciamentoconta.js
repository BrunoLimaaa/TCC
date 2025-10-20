// --- Redirecionamento de páginas ---
function redirect(url) {
  window.location.href = url;
}

// --- Modal (Adicionar Conta) ---
const modal = document.getElementById("addAccountModal");
document.getElementById("addAccountBtn").addEventListener("click", () => modal.classList.remove("hidden"));
document.getElementById("cancelBtn").addEventListener("click", () => modal.classList.add("hidden"));

// --- Criar conta ---
document.getElementById("addAccountForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.getElementById("nome").value.trim();
  const email = document.getElementById("email").value.trim();
  const senha = document.getElementById("senha").value.trim();
  const confirmacao_senha = document.getElementById("confirmacao_senha").value.trim();
  const cargo = document.getElementById("cargo").value;

  if (!nome || !email || !senha || !confirmacao_senha || !cargo) {
    alert("⚠️ Preencha todos os campos!");
    return;
  }

  if (senha !== confirmacao_senha) {
    alert("⚠️ As senhas não coincidem!");
    return;
  }

  try {
    const res = await fetch("http://localhost:4000/admin/adicionar-conta", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome, email, senha, confirmacao_senha, cargo })
    });

    const data = await res.json();

    if (!res.ok) {
      alert(data.erro || "Erro ao criar conta.");
      return;
    }

    alert(data.mensagem || "✅ Conta criada com sucesso!");
    e.target.reset();
    modal.classList.add("hidden");
    carregarContas();
  } catch (err) {
    console.error(err);
    alert("❌ Erro ao conectar com o servidor.");
  }
});

// --- Carregar lista de contas ---
async function carregarContas() {
  const lista = document.getElementById("accountsList");
  lista.innerHTML = "";

  try {
    const res = await fetch("http://localhost:4000/listar-usuarios");
    const contas = await res.json();

    contas.forEach(u => {
      const li = document.createElement("li");
      li.className = "account-item flex items-center space-x-2 bg-white rounded p-2 shadow cursor-pointer hover:bg-gray-100 transition";
      li.innerHTML = `
        <img src="${u.foto || 'https://placehold.co/24x24/png?text=U'}" alt="User" class="rounded-full w-8 h-8">
        <div>
          <p class="text-green-900 font-semibold">${u.nome}</p>
          <p class="text-gray-400 text-xs">${u.cargo || "Funcionário"}</p>
        </div>
      `;
      li.addEventListener("click", () => mostrarUsuario(u.id));
      lista.appendChild(li);
    });
  } catch (err) {
    console.error("Erro ao carregar contas:", err);
    alert("Erro ao carregar a lista de contas.");
  }
}

// --- Mostrar detalhes do usuário selecionado ---
async function mostrarUsuario(id) {
  try {
    const res = await fetch(`http://localhost:4000/usuario/${id}`);
    const user = await res.json();

    if (!res.ok) {
      alert(user.erro || "Usuário não encontrado.");
      return;
    }

    // Esconde o texto inicial e mostra os detalhes do usuário
    const title = document.getElementById("userDetails");
    const info = document.getElementById("userInfo");
    title.classList.add("hidden");
    info.classList.remove("hidden");

    // Preenche informações do usuário
    document.getElementById("userPhoto").src = user.foto || "https://placehold.co/100x100/png?text=User";
    document.getElementById("userName").textContent = user.nome;
    document.getElementById("userCargo").textContent = user.cargo || "Funcionário";
    document.getElementById("userObs").value = user.observacao || "";

    // Botão salvar observação
    document.getElementById("saveObsBtn").onclick = async () => {
      const obs = document.getElementById("userObs").value.trim();

      try {
        const r = await fetch(`http://localhost:4000/usuario/${id}/observacao`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ observacao: obs })
        });
        const data = await r.json();
        if (!r.ok) {
          alert(data.erro || "Erro ao salvar observação.");
          return;
        }
        alert("✅ Observação salva com sucesso!");
      } catch (err) {
        console.error("Erro ao salvar observação:", err);
        alert("Erro ao salvar observação no servidor.");
      }
    };
  } catch (err) {
    console.error("Erro ao buscar usuário:", err);
    alert("Erro ao buscar dados do usuário.");
  }
}

// --- Inicializar ---
window.addEventListener("DOMContentLoaded", carregarContas);