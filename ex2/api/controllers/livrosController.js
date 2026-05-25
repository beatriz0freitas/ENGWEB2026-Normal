const Livro = require("../models/livroModel");

function erro(status, mensagem) {
  const err = new Error(mensagem);
  err.status = status;
  return err;
}

function escaparRegex(valor) {
  return String(valor).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function filtroPesquisa(search) {
  if (!search || !String(search).trim()) return {};
  const regex = new RegExp(escaparRegex(String(search).trim()), "i");
  return { $or: [{ titulo: regex }, { autor: regex }] };
}

function validarLivro(dados) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    throw erro(400, "O corpo do pedido deve ser um objeto JSON.");
  }

  const livro = {
    titulo: String(dados.titulo || "").trim(),
    autor: String(dados.autor || "").trim(),
    paginas: Number(dados.paginas),
    genero: String(dados.genero || "").trim(),
    lido: dados.lido === undefined ? false : Boolean(dados.lido),
  };

  if (!livro.titulo) throw erro(400, "Campo obrigatorio em falta: titulo.");
  if (!livro.autor) throw erro(400, "Campo obrigatorio em falta: autor.");
  if (!Number.isInteger(livro.paginas) || livro.paginas <= 0) {
    throw erro(400, "Campo paginas deve ser um inteiro positivo.");
  }
  if (!livro.genero) throw erro(400, "Campo obrigatorio em falta: genero.");

  return livro;
}

// Listar livros (com filtro de pesquisa opcional)
async function listar(search) {
  const filtro = filtroPesquisa(search);
  return await Livro.find(filtro).sort({ titulo: 1 }).lean().exec();
}

// Inserir novo livro
async function inserir(dados) {
  const livro = validarLivro(dados);
  const criado = await Livro.create(livro);
  return criado.toObject();
}

// Alterar estado de leitura do livro
async function alterarEstado(id, dados) {
  if (!dados || typeof dados.lido !== "boolean") {
    throw erro(400, "O pedido PUT deve conter o campo booleano lido.");
  }

  const livro = await Livro.findByIdAndUpdate(
    id,
    { $set: { lido: dados.lido } },
    { new: true }
  ).lean().exec();
  
  return livro;
}

// Remover livro
async function remover(id) {
  const livro = await Livro.findByIdAndDelete(id).lean().exec();
  return livro;
}

module.exports = {
  listar,
  inserir,
  alterarEstado,
  remover,
};
