const chatWindow = document.getElementById("chatWindow");
const chatToggle = document.getElementById("chatToggle");
const chatClose = document.getElementById("chatClose");
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const chatSend = document.getElementById("chatSend");

// Verifica se todos os elementos existem
if (!chatWindow || !chatToggle || !chatMessages || !chatInput || !chatSend) {
    console.error('Elementos do chat não encontrados');
}

function addMessage(sender, text) {
    const msg = document.createElement("div");
    msg.className = sender === "user" ? "text-right mb-2" : "text-left mb-2";
    msg.innerHTML = `
        <span class="inline-block px-3 py-2 rounded-lg ${sender === "user" ? "bg-blue-500 text-white" : "bg-gray-700 text-white"}">
            ${text}
        </span>`;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

async function sendToServer(message) {
    console.log('Enviando mensagem:', message);
    
    // Mostra indicador de digitação
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'text-left';
    typingIndicator.id = 'typing';
    typingIndicator.innerHTML = '<span class="inline-block px-3 py-2 rounded-lg bg-gray-700 text-white">Digitando...</span>';
    chatMessages.appendChild(typingIndicator);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    try {
        const response = await fetch("http://localhost:4800/api/chat", {
            method: "POST",
            headers: { 
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ message: message })
        });

        console.log('Status da resposta:', response.status);

        // Remove indicador de digitação
        document.getElementById('typing')?.remove();

        if (!response.ok) {
            throw new Error(`Erro HTTP: ${response.status}`);
        }

        const data = await response.json();
        console.log('Resposta do servidor:', data);
        addMessage("bot", data.reply || 'Não consegui gerar uma resposta.');
    } catch (error) {
        console.error('Erro completo:', error);
        document.getElementById('typing')?.remove();
        addMessage("bot", 'Erro ao conectar com o servidor. Verifique se o servidor está rodando.');
    }
}

// Inicialização do chat
chatToggle.onclick = () => {
    chatWindow.classList.toggle("hidden");
    if (!chatWindow.dataset.initialized) {
        addMessage("bot", "Pelo visto seu percentual está abaixo de 50%, gostaria de algumas dicas de como melhorar?");
        chatWindow.dataset.initialized = 'true';
    }
    chatInput.focus();
};

if (chatClose) {
    chatClose.onclick = () => chatWindow.classList.add("hidden");
}

chatSend.onclick = () => {
    const text = chatInput.value.trim();
    if (!text) return;
    addMessage("user", text);
    chatInput.value = "";
    sendToServer(text);
};

chatInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") chatSend.click();
});