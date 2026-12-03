const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
app.use(cors());
app.use(express.json());
app.use((req, res, next) => {
  console.log(req.method, req.originalUrl);
  next();
});

// Persistência simples em arquivo JSON
const DB_FILE = path.join(__dirname, "livros.json");
const seed = [
  { id: 1, titulo: "Dom Casmurro", autor: "Machado de Assis", ano: 1899, disponivel: true },
  { id: 2, titulo: "O Cortiço", autor: "Aluísio Azevedo", ano: 1890, disponivel: true },
  { id: 3, titulo: "Capitães da Areia", autor: "Jorge Amado", ano: 1937, disponivel: false },
];
const ler = () => {
  if (!fs.existsSync(DB_FILE)) fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2));
  return JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
};
const salvar = (d) => fs.writeFileSync(DB_FILE, JSON.stringify(d, null, 2));

function validar(b) {
  if (!b.titulo || !String(b.titulo).trim()) return "O campo 'titulo' é obrigatório.";
  if (!b.autor || !String(b.autor).trim()) return "O campo 'autor' é obrigatório.";
  if (b.ano !== undefined && b.ano !== "" && Number.isNaN(Number(b.ano))) return "O campo 'ano' deve ser numérico.";
  return null;
}

// Página inicial (só para confirmar que a API está no ar)
app.get("/", (req, res) => {
  res.send("<h2>API da Biblioteca funcionando ✅</h2><p>Veja os livros em <a href='/livros'>/livros</a></p>");
});

// GET /livros -> lista (aceita ?busca=)
app.get("/livros", (req, res) => {
  let livros = ler();
  const q = (req.query.busca || "").toLowerCase();
  if (q) livros = livros.filter((l) => l.titulo.toLowerCase().includes(q) || l.autor.toLowerCase().includes(q));
  res.json(livros);
});

// GET /livros/:id -> consulta
app.get("/livros/:id", (req, res) => {
  const livro = ler().find((l) => l.id === Number(req.params.id));
  if (!livro) return res.status(404).json({ erro: "Livro não encontrado." });
  res.json(livro);
});

// POST /livros -> cadastro
app.post("/livros", (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });
  const livros = ler();
  const novo = {
    id: livros.length ? Math.max(...livros.map((l) => l.id)) + 1 : 1,
    titulo: req.body.titulo.trim(),
    autor: req.body.autor.trim(),
    ano: req.body.ano ? Number(req.body.ano) : null,
    disponivel: req.body.disponivel !== false,
  };
  livros.push(novo);
  salvar(livros);
  res.status(201).json(novo);
});

// PUT /livros/:id -> atualização
app.put("/livros/:id", (req, res) => {
  const erro = validar(req.body);
  if (erro) return res.status(400).json({ erro });
  const livros = ler();
  const i = livros.findIndex((l) => l.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ erro: "Livro não encontrado." });
  livros[i] = {
    ...livros[i],
    titulo: req.body.titulo.trim(),
    autor: req.body.autor.trim(),
    ano: req.body.ano ? Number(req.body.ano) : null,
    disponivel: req.body.disponivel !== false,
  };
  salvar(livros);
  res.json(livros[i]);
});

// DELETE /livros/:id -> exclusão
app.delete("/livros/:id", (req, res) => {
  const livros = ler();
  const i = livros.findIndex((l) => l.id === Number(req.params.id));
  if (i === -1) return res.status(404).json({ erro: "Livro não encontrado." });
  livros.splice(i, 1);
  salvar(livros);
  res.status(204).send();
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => console.log(`API da Biblioteca em http://localhost:${PORT}`));
