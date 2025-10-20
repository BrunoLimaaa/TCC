import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { GoogleGenerativeAI } from "@google/generative-ai";

// Leia a chave da variável de ambiente (NUNCA deixar hardcoded)
const API_KEY = process.env.GENAI_API_KEY;
if (!API_KEY) {
  console.error("ERRO: defina a variável GENAI_API_KEY antes de iniciar o servidor.");
  process.exit(1);
}

const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash-lite" });

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post("/chat", async (req, res) => {
  try {
    const message = (req.body && req.body.message) || "";
    if (!message) return res.status(400).json({ error: "message required" });

    const result = await model.generateContent(message);
    const reply = result?.response?.text || "Desculpe, não consegui responder agora.";
    return res.json({ reply });
  } catch (err) {
    console.error("chat error:", err);
    return res.status(500).json({ error: "erro interno" });
  }
});

const PORT = 4000;
app.listen(PORT, () => console.log(`Chat server rodando em http://localhost:${PORT}`));
