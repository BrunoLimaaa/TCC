import express from "express";
import sqlite3 from "sqlite3";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import multer from "multer";
import fs from "fs";

const app = express();
app.use(cors({ origin: "*" }));
app.use(express.json());

// ====== Caminhos ======
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir os arquivos HTML e JS
app.use(express.static(__dirname));

// ====== Banco de dados ======
const sqlite = sqlite3.verbose();
const db = new sqlite3.Database("./banco.db");

// Criar tabelas
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT,
    email TEXT UNIQUE,
    senha TEXT,
    cargo TEXT DEFAULT 'Administrador',
    confirmado INTEGER DEFAULT 0,
    codigo_confirmacao TEXT,
    expira_em INTEGER,
    observacao TEXT DEFAULT '',
    foto TEXT DEFAULT ''
  )`);

  // Tabela com coluna para conteúdo do CSV
  db.run(`
    CREATE TABLE IF NOT EXISTS arquivos_csv (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      caminho TEXT NOT NULL,
      conteudo TEXT,
      data_upload DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `, (err) => {
    if (err) {
      console.error("❌ Erro ao criar tabela arquivos_csv:", err.message);
    } else {
      console.log("✅ Tabela arquivos_csv criada/verificada");
      
      // Adiciona a coluna conteudo se não existir
      db.run(`ALTER TABLE arquivos_csv ADD COLUMN conteudo TEXT`, (err) => {
        if (err && !err.message.includes('duplicate column name')) {
          console.error("❌ Erro ao adicionar coluna conteudo:", err.message);
        } else {
          console.log("✅ Coluna 'conteudo' verificada/adicionada");
        }
      });
    }
  });
});

// ====== Configuração do envio de e-mails ======
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: "plantador.batata@gmail.com",
    pass: "zbqh utwk vqdz qwdk",
  },
});

// ====== Cadastro padrão (com envio de e-mail) ======
app.post("/register", async (req, res) => {
  const { nome, email, senha, confirmacao_senha } = req.body;

  if (!nome || !email || !senha || !confirmacao_senha)
    return res.status(400).json({ erro: "Preencha todos os campos" });

  if (senha !== confirmacao_senha)
    return res.status(400).json({ erro: "As senhas não coincidem" });

  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    const expira = Date.now() + 15 * 60 * 1000;

    db.run(
      `INSERT INTO usuarios (nome, email, senha, cargo, confirmado, codigo_confirmacao, expira_em)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [nome, email, senhaHash, "Administrador", 0, codigo, expira],
      (err) => {
        if (err) return res.status(400).json({ erro: "E-mail já cadastrado" });

        transporter.sendMail(
          {
            from: "plantador.batata@gmail.com",
            to: email,
            subject: "Confirmação de Conta",
            text: `Olá ${nome}, seu código de confirmação é: ${codigo}`,
          },
          (error) => {
            if (error)
              return res.status(500).json({ erro: "Erro ao enviar e-mail: " + error.message });

            res.json({ mensagem: "✅ Usuário cadastrado! Verifique seu e-mail para confirmar a conta." });
          }
        );
      }
    );
  } catch (e) {
    res.status(500).json({ erro: "Erro no servidor: " + e.message });
  }
});

// ====== Confirmar conta ======
app.post("/confirmar", (req, res) => {
  const { email, codigo } = req.body;

  db.get(`SELECT * FROM usuarios WHERE email = ?`, [email], (err, user) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (!user) return res.status(400).json({ erro: "Usuário não encontrado" });

    if (user.confirmado) return res.json({ mensagem: "Conta já confirmada!" });
    if (user.codigo_confirmacao !== codigo)
      return res.status(400).json({ erro: "Código incorreto" });
    if (Date.now() > user.expira_em)
      return res.status(400).json({ erro: "Código expirado. Solicite um novo." });

    db.run(`UPDATE usuarios SET confirmado = 1 WHERE email = ?`, [email], (err) => {
      if (err) return res.status(500).json({ erro: err.message });
      res.json({ mensagem: "✅ Conta confirmada com sucesso!" });
    });
  });
});

// ====== Reenviar código de confirmação ======
app.post("/reenviar-codigo", (req, res) => {
  const { email } = req.body;

  db.get(`SELECT * FROM usuarios WHERE email = ?`, [email], (err, user) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (!user) return res.status(400).json({ erro: "Usuário não encontrado" });

    const codigo = Math.floor(100000 + Math.random() * 900000).toString();
    const expira = Date.now() + 15 * 60 * 1000;

    db.run(
      `UPDATE usuarios SET codigo_confirmacao = ?, expira_em = ? WHERE email = ?`,
      [codigo, expira, email],
      (err) => {
        if (err) return res.status(500).json({ erro: err.message });

        transporter.sendMail(
          {
            from: "plantador.batata@gmail.com",
            to: email,
            subject: "Novo Código de Confirmação",
            text: `Seu novo código de confirmação é: ${codigo}`,
          },
          (error) => {
            if (error)
              return res.status(500).json({ erro: "Erro ao enviar e-mail: " + error.message });

            res.json({ mensagem: "📨 Novo código enviado com sucesso!" });
          }
        );
      }
    );
  });
});

// ====== Cadastro via painel admin (já confirmado) ======
app.post("/admin/adicionar-conta", async (req, res) => {
  const { nome, email, senha, confirmacao_senha, cargo } = req.body;

  if (!nome || !email || !senha || !confirmacao_senha || !cargo)
    return res.status(400).json({ erro: "Preencha todos os campos" });

  if (senha !== confirmacao_senha)
    return res.status(400).json({ erro: "As senhas não coincidem" });

  try {
    const senhaHash = await bcrypt.hash(senha, 10);
    db.run(
      `INSERT INTO usuarios (nome, email, senha, cargo, confirmado) VALUES (?, ?, ?, ?, 1)`,
      [nome, email, senhaHash, cargo],
      (err) => {
        if (err) return res.status(400).json({ erro: "E-mail já cadastrado" });
        res.json({ mensagem: "✅ Conta criada com sucesso!" });
      }
    );
  } catch (e) {
    res.status(500).json({ erro: "Erro no servidor: " + e.message });
  }
});

// ====== Login (somente após confirmação) ======
app.post("/login", (req, res) => {
  const { email, senha } = req.body;

  db.get(`SELECT * FROM usuarios WHERE email = ?`, [email], async (err, user) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (!user) return res.status(400).json({ erro: "Usuário não encontrado" });
    if (!user.confirmado)
      return res.status(400).json({ erro: "Conta não confirmada. Verifique seu e-mail." });

    const ok = await bcrypt.compare(senha, user.senha);
    if (!ok) return res.status(400).json({ erro: "Senha incorreta" });

    const token = jwt.sign({ id: user.id, email: user.email }, "segredo", { expiresIn: "1h" });
    res.json({ mensagem: "Login realizado com sucesso!", token });
  });
});

// ====== Listar, buscar e atualizar observação ======
app.get("/listar-usuarios", (req, res) => {
  db.all(`SELECT id, nome, email, cargo, observacao, foto FROM usuarios ORDER BY id DESC`, [], (err, rows) => {
    if (err) return res.status(500).json({ erro: err.message });
    res.json(rows);
  });
});

app.get("/usuario/:id", (req, res) => {
  db.get(`SELECT id, nome, email, cargo, observacao, foto FROM usuarios WHERE id = ?`, [req.params.id], (err, user) => {
    if (err) return res.status(500).json({ erro: err.message });
    if (!user) return res.status(404).json({ erro: "Usuário não encontrado" });
    res.json(user);
  });
});

app.post("/usuario/:id/observacao", (req, res) => {
  const { observacao } = req.body;
  db.run(`UPDATE usuarios SET observacao = ? WHERE id = ?`, [observacao, req.params.id], function (err) {
    if (err) return res.status(500).json({ erro: err.message });
    if (this.changes === 0) return res.status(404).json({ erro: "Usuário não encontrado" });
    res.json({ mensagem: "✅ Observação salva com sucesso!" });
  });
});

// ====== Configuração do Multer ======
const uploadsDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
  console.log("✅ Pasta uploads criada:", uploadsDir);
}

// Configuração do multer para salvar com nome original
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    // Usar nome original do arquivo
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.originalname.match(/\.csv$/i)) {
      return cb(new Error("Somente arquivos .csv são permitidos"));
    }
    cb(null, true);
  }
});

// ====== ROTA DE UPLOAD - LÊ CONTEÚDO DO CSV ======
app.post("/upload-csv", upload.single("arquivo"), (req, res) => {
  console.log("📥 Upload de CSV recebido");
  
  if (!req.file) {
    console.error("❌ Nenhum arquivo recebido");
    return res.status(400).json({ erro: "Nenhum arquivo enviado" });
  }

  console.log("✅ Arquivo recebido:", {
    originalname: req.file.originalname,
    filename: req.file.filename,
    path: req.file.path,
    size: req.file.size
  });

  // GERA UM NOME ÚNICO PARA O ARQUIVO
  const nomeOriginal = req.file.originalname;
  const timestamp = Date.now();
  const nomeUnico = `${timestamp}_${nomeOriginal}`;
  const caminho = req.file.path;

  console.log("📝 Nome único gerado:", nomeUnico);

  // LÊ O CONTEÚDO DO ARQUIVO CSV
  let conteudoCsv = '';
  try {
    conteudoCsv = fs.readFileSync(caminho, 'utf8');
    console.log("📄 Conteúdo do CSV lido com sucesso, tamanho:", conteudoCsv.length, "caracteres");
  } catch (error) {
    console.error("❌ Erro ao ler conteúdo do CSV:", error);
    conteudoCsv = 'Erro ao ler arquivo';
  }

  // VERIFICA SE A TABELA EXISTE
  db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='arquivos_csv'", (err, row) => {
    if (err) {
      console.error("❌ Erro ao verificar tabela:", err);
      return res.status(500).json({ erro: "Erro no banco de dados" });
    }

    if (!row) {
      console.error("❌ Tabela arquivos_csv não existe");
      return res.status(500).json({ erro: "Tabela não encontrada" });
    }

    console.log("✅ Tabela arquivos_csv existe, inserindo dados...");

    // INSERE O ARQUIVO NO BANCO COM NOME ÚNICO E CONTEÚDO
    db.run(
      `INSERT INTO arquivos_csv (nome, caminho, conteudo) VALUES (?, ?, ?)`,
      [nomeUnico, caminho, conteudoCsv],
      function (err) {
        if (err) {
          console.error("❌ Erro ao inserir no banco:", err.message);
          return res.status(500).json({ erro: "Erro ao salvar no banco: " + err.message });
        }

        console.log("✅ Arquivo inserido no banco:", {
          id: this.lastID,
          changes: this.changes,
          nome: nomeUnico
        });

        // CONTA O TOTAL DE ARQUIVOS
        db.get(`SELECT COUNT(*) as total FROM arquivos_csv`, [], (err, row) => {
          if (err) {
            console.error("❌ Erro ao contar arquivos:", err);
            return res.status(500).json({ erro: "Erro ao contar arquivos" });
          }

          console.log("📊 Total de arquivos no banco:", row.total);

          res.json({
            mensagem: "✅ Arquivo salvo com sucesso!",
            totalCsvs: row.total,
            id: this.lastID,
            nome: nomeUnico,
            nomeOriginal: nomeOriginal,
            caminho: caminho,
            conteudo: conteudoCsv.substring(0, 1000) + (conteudoCsv.length > 1000 ? '...' : '') // Primeiros 1000 caracteres
          });
        });
      }
    );
  });
});

// ====== Rota para listar CSVs ======
app.get("/listar-csv", (req, res) => {
  console.log("📋 Listando CSVs do banco...");
  
  db.all(`SELECT id, nome, caminho, conteudo, data_upload FROM arquivos_csv ORDER BY id DESC`, [], (err, rows) => {
    if (err) {
      console.error("❌ Erro ao listar CSVs:", err.message);
      return res.status(500).json({ erro: err.message });
    }
    
    console.log(`✅ ${rows.length} arquivos CSV encontrados`);
    res.json(rows);
  });
});

// ====== Obter conteúdo completo de um CSV ======
app.get("/csv-conteudo/:id", (req, res) => {
  const id = req.params.id;
  
  db.get(`SELECT nome, conteudo FROM arquivos_csv WHERE id = ?`, [id], (err, row) => {
    if (err) {
      console.error("Erro ao buscar conteúdo do CSV:", err);
      return res.status(500).json({ erro: err.message });
    }
    
    if (!row) {
      return res.status(404).json({ erro: "Arquivo não encontrado" });
    }
    
    res.json({
      nome: row.nome,
      conteudo: row.conteudo || 'Arquivo vazio ou conteúdo não disponível'
    });
  });
});

// ====== Servir arquivos CSV ======
app.get("/download-csv/:id", (req, res) => {
  const id = req.params.id;
  
  db.get(`SELECT nome, caminho FROM arquivos_csv WHERE id = ?`, [id], (err, row) => {
    if (err) {
      console.error("Erro ao buscar arquivo:", err);
      return res.status(500).json({ erro: err.message });
    }
    
    if (!row) {
      return res.status(404).json({ erro: "Arquivo não encontrado" });
    }
    
    res.download(row.caminho, row.nome, (err) => {
      if (err) {
        console.error("Erro ao baixar arquivo:", err);
        res.status(500).json({ erro: "Erro ao baixar arquivo" });
      }
    });
  });
});

// ====== Health check ======
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Servidor rodando", timestamp: new Date().toISOString() });
});

// ====== Contar total de CSVs ======
app.get("/total-csvs", (req, res) => {
  db.get(`SELECT COUNT(*) as total FROM arquivos_csv`, [], (err, row) => {
    if (err) {
      console.error("Erro ao contar CSVs:", err);
      return res.status(500).json({ erro: err.message });
    }
    res.json({ total: row.total });
  });
});

// ====== Excluir CSV ======
app.post("/delete-csv", (req, res) => {
  const { nome } = req.body;
  if (!nome) return res.status(400).json({ erro: "Nome do arquivo não informado." });

  db.get(`SELECT caminho FROM arquivos_csv WHERE nome = ?`, [nome], (err, row) => {
    if (err) {
      console.error("Erro ao buscar arquivo:", err);
      return res.status(500).json({ erro: err.message });
    }

    if (!row) {
      return res.status(404).json({ erro: "Arquivo não encontrado no banco." });
    }

    const filePath = row.caminho;

    // Remove arquivo físico
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log("🗑️ Arquivo físico removido:", filePath);
    }

    // Remove registro do banco
    db.run("DELETE FROM arquivos_csv WHERE nome = ?", [nome], function (err) {
      if (err) {
        console.error("Erro ao excluir do banco:", err.message);
        return res.status(500).json({ erro: "Erro ao excluir do banco." });
      }

      console.log(`✅ Arquivo ${nome} excluído com sucesso. Changes: ${this.changes}`);
      res.json({ mensagem: `Arquivo ${nome} excluído com sucesso.` });
    });
  });
});

// ====== Debug: Ver tabelas do banco ======
app.get("/debug-tabelas", (req, res) => {
  db.all("SELECT name FROM sqlite_master WHERE type='table'", [], (err, tables) => {
    if (err) {
      console.error("Erro ao listar tabelas:", err);
      return res.status(500).json({ erro: err.message });
    }
    
    console.log("📊 Tabelas no banco:", tables);
    
    // Para cada tabela, mostra os dados
    const promises = tables.map(table => {
      return new Promise((resolve) => {
        db.all(`SELECT * FROM ${table.name}`, [], (err, rows) => {
          if (err) {
            resolve({ table: table.name, error: err.message });
          } else {
            resolve({ table: table.name, data: rows });
          }
        });
      });
    });
    
    Promise.all(promises).then(results => {
      res.json({ tabelas: tables, dados: results });
    });
  });
});

// ====== Recriar tabela sem constraint UNIQUE ======
app.post("/recriar-tabela-csv", (req, res) => {
  db.serialize(() => {
    // Backup dos dados existentes
    db.run(`CREATE TABLE IF NOT EXISTS arquivos_csv_backup AS SELECT * FROM arquivos_csv`);
    
    // Remove tabela antiga
    db.run(`DROP TABLE IF EXISTS arquivos_csv`);
    
    // Cria nova tabela sem UNIQUE
    db.run(`CREATE TABLE arquivos_csv (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      caminho TEXT NOT NULL,
      conteudo TEXT,
      data_upload DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    
    // Restaura dados
    db.run(`INSERT INTO arquivos_csv SELECT * FROM arquivos_csv_backup`);
    db.run(`DROP TABLE arquivos_csv_backup`);
    
    console.log("✅ Tabela arquivos_csv recriada sem constraint UNIQUE");
    res.json({ mensagem: "Tabela recriada com sucesso!" });
  });
});

// Log de requisições
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// CORS para upload
app.options("/upload-csv", (req, res) => {
  res.header("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.sendStatus(200);
});

// Handler global de erros
app.use((err, req, res, next) => {
  console.error("❌ Erro global:", err);
  if (err.message && err.message.includes("Somente arquivos .csv")) {
    return res.status(400).json({ erro: err.message });
  }
  if (err.code === "LIMIT_FILE_SIZE") {
    return res.status(400).json({ erro: "Arquivo muito grande (máximo 5MB)" });
  }
  res.status(500).json({ erro: err.message || "Erro desconhecido" });
});

// ====== Servir páginas ======
app.get("/", (req, res) => res.sendFile(path.join(__dirname, "index.html")));
app.get("/gerenciamentoconta", (req, res) => res.sendFile(path.join(__dirname, "gerenciamentoconta.html")));
app.get("/gerenciamentometaseokrs", (req, res) => res.sendFile(path.join(__dirname, "gerenciamentometaseokrs.html")));

// ====== Iniciar servidor ======
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
  console.log(`📁 Pasta de uploads: ${uploadsDir}`);
  console.log(`💾 Banco de dados: ./banco.db`);
});