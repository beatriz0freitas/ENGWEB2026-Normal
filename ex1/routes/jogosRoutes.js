const express = require("express");
const jogosController = require("../controllers/jogosController");

const router = express.Router();

function enviarErro(res, err, estado = 500) {
  const status = err.status || estado;
  res.status(status).json({ erro: err.message || String(err) });
}

function openApiSpec(req) {
  const baseUrl = `${req.protocol}://${req.get("host")}`;
  return {
    openapi: "3.0.0",
    info: {
      title: "ENGWEB2026 Normal - API Jogos de Tabuleiro",
      version: "1.0.0",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/jogos": {
        get: {
          summary: "Lista jogos, com filtro opcional por editora",
          parameters: [
            {
              name: "editora",
              in: "query",
              required: false,
              schema: { type: "string" },
              description: "Filtra por nome ou id da editora (ex: ?editora=KOSMOS)",
            },
          ],
          responses: { 200: { description: "Lista de jogos" } },
        },
        post: {
          summary: "Cria um jogo",
          responses: { 201: { description: "Jogo criado" } },
        },
      },
      "/jogos/{id}": {
        get: {
          summary: "Consulta um jogo",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { 200: { description: "Jogo encontrado" }, 404: { description: "Nao encontrado" } },
        },
        put: {
          summary: "Atualiza um jogo",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { 200: { description: "Jogo atualizado" }, 404: { description: "Nao encontrado" } },
        },
        delete: {
          summary: "Remove um jogo",
          parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
          responses: { 200: { description: "Jogo removido" }, 404: { description: "Nao encontrado" } },
        },
      },
      "/autores": {
        get: {
          summary: "Lista autores e respetivos jogos",
          responses: { 200: { description: "Lista de autores" } },
        },
      },
      "/categorias": {
        get: {
          summary: "Lista categorias e respetivos jogos",
          responses: { 200: { description: "Lista de categorias" } },
        },
      },
    },
  };
}

router.get("/", (req, res) => {
  res.json({
    servico: "API de Jogos de Tabuleiro",
    database: process.env.DATABASE || "jogostabuleiro",
    collection: process.env.COLLECTION || "jogos",
    rotas: ["/jogos", "/jogos/:id", "/jogos?editora=EEEE", "/autores", "/categorias", "/api-docs"],
  });
});

router.get("/api-docs", (req, res) => {
  const spec = JSON.stringify(openApiSpec(req));
  res.type("html").send(`<!doctype html>
<html lang="pt">
<head>
  <meta charset="utf-8">
  <title>Swagger - Jogos de Tabuleiro</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css">
</head>
<body>
  <div id="swagger-ui"></div>
  <script src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
  <script>
    window.onload = () => SwaggerUIBundle({ spec: ${spec}, dom_id: "#swagger-ui" });
  </script>
</body>
</html>`);
});

router.get("/autores", async (req, res) => {
  try {
    res.json(await jogosController.listarAutores());
  } catch (err) {
    enviarErro(res, err);
  }
});

router.get("/categorias", async (req, res) => {
  try {
    res.json(await jogosController.listarCategorias());
  } catch (err) {
    enviarErro(res, err);
  }
});

router.get("/jogos", async (req, res) => {
  try {
    res.json(await jogosController.listar(req.query));
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

router.get("/jogos/:id", async (req, res) => {
  try {
    const jogo = await jogosController.consultar(req.params.id);
    if (!jogo) return res.status(404).json({ erro: "Jogo nao encontrado" });
    res.json(jogo);
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

router.post("/jogos", async (req, res) => {
  try {
    const jogo = await jogosController.inserir(req.body);
    res.status(201).json(jogo);
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

router.put("/jogos/:id", async (req, res) => {
  try {
    const jogo = await jogosController.atualizar(req.params.id, req.body);
    if (!jogo) return res.status(404).json({ erro: "Jogo nao encontrado" });
    res.json(jogo);
  } catch (err) {
    enviarErro(res, err, 400);
  }
});

router.delete("/jogos/:id", async (req, res) => {
  try {
    const jogo = await jogosController.remover(req.params.id);
    if (!jogo) return res.status(404).json({ erro: "Jogo nao encontrado" });
    res.json({ removido: true, id: req.params.id, jogo });
  } catch (err) {
    enviarErro(res, err);
  }
});

module.exports = router;
