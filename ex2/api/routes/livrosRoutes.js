const express = require("express");
const livrosController = require("../controllers/livrosController");

const router = express.Router();

function enviarErro(res, err, estado = 500) {
  const status = err.status || (err.name === "CastError" ? 400 : estado);
  res.status(status).json({ erro: err.message || String(err) });
}

// Rota raiz: informações da API
router.get("/", (req, res) => {
  res.json({
    servico: "API da Minha Lista de Leituras",
    rotas: ["GET /api/livros", "POST /api/livros", "PUT /api/livros/:id", "DELETE /api/livros/:id"],
  });
});

// GET: Obter livros (com ou sem pesquisa)
router.get("/api/livros", async (req, res) => {
  try {
    res.json(await livrosController.listar(req.query.search));
  } catch (err) {
    enviarErro(res, err);
  }
});

// POST: Adicionar um novo livro
router.post("/api/livros", async (req, res) => {
  try {
    const livro = await livrosController.inserir(req.body);
    res.status(201).json(livro);
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

// PUT: Marcar livro como lido/por ler
router.put("/api/livros/:id", async (req, res) => {
  try {
    const livro = await livrosController.alterarEstado(req.params.id, req.body);
    if (!livro) return res.status(404).json({ erro: "Livro nao encontrado" });
    res.json(livro);
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

// DELETE: Remover um livro
router.delete("/api/livros/:id", async (req, res) => {
  try {
    const livro = await livrosController.remover(req.params.id);
    if (!livro) return res.status(404).json({ erro: "Livro nao encontrado" });
    res.json({ removido: true, id: req.params.id, livro });
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

module.exports = router;
