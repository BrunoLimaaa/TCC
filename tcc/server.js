import express from 'express';
import fetch from 'node-fetch';
import cors from 'cors';

const app = express();
const PORT = 4800;

// Middlewares
app.use(cors());
app.use(express.json());

const GEMINI_API_KEY = 'AIzaSyBSwBsNmScjuEF6OT1_h9Wq9D5VKExpuP0';

// Rota de chat - DEVE SER /api/chat
app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    console.log("Mensagem recebida:", message);

    try {
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-001:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: message
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 200,
                        topP: 0.8,
                        topK: 40
                    }
                })
            }
        );

        const data = await response.json();
        console.log("Resposta da API:", data);
        
        if(data.candidates && data.candidates[0] && data.candidates[0].content) {
            res.json({ reply: data.candidates[0].content.parts[0].text });
        } else if (data.error) {
            console.error("Erro da API:", data.error);
            res.json({ reply: `Erro na API: ${data.error.message}` });
        } else {
            res.json({ reply: "Não consegui gerar uma resposta." });
        }
    } catch (err) {
        console.error("Erro:", err);
        res.status(500).json({ reply: "Erro ao conectar com a API." });
    }
});

app.post('/api/chat', async (req, res) => {
    const { message } = req.body;
    console.log("✅ REQUISIÇÃO RECEBIDA na rota /api/chat");
    console.log("Mensagem recebida:", message);
    
    // resto do código...
});

app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`));