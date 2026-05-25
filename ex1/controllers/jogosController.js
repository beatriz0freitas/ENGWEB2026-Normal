const Jogo = require("../models/jogoModel");

function erro(status, mensagem) {
  const err = new Error(mensagem);
  err.status = status;
  return err;
}

function escaparRegex(valor) {
  return String(valor).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function textoExato(valor) {
  return new RegExp(`^${escaparRegex(valor)}$`, "i");
}

function numero(valor, nomeCampo) {
  const convertido = Number(valor);
  if (!Number.isInteger(convertido)) {
    throw erro(400, `Parametro invalido para ${nomeCampo}`);
  }
  return convertido;
}

function filtroIdentificador(id) {
  return { _id: id };
}

function construirFiltro(query = {}) {
  const filtro = {};

  if (query.editora) {
    filtro.$or = [
      { "editoras.name": textoExato(query.editora) },
      { "editoras.id": textoExato(query.editora) },
    ];
  }

  const categoria = query.categoria || query.category;
  if (categoria) filtro.category = textoExato(categoria);

  const ano = query.ano || query.year;
  if (ano) filtro.year = numero(ano, "year");

  if (query.autor) {
    filtro["autores.name"] = textoExato(query.autor);
  }

  if (query.mecanica) {
    filtro["mecanicas.name"] = textoExato(query.mecanica);
  }

  return filtro;
}

function prepararJogo(dados, exigirId = true) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) {
    throw erro(400, "O corpo do pedido deve ser um objeto JSON.");
  }

  const jogo = { ...dados };
  const identificador =
    jogo._id !== undefined && jogo._id !== null ? jogo._id : jogo.id;

  if (
    jogo._id !== undefined &&
    jogo.id !== undefined &&
    String(jogo._id) !== String(jogo.id)
  ) {
    throw erro(400, "Os campos _id e id devem identificar o mesmo jogo.");
  }

  delete jogo.id;

  if (identificador !== undefined && identificador !== null) {
    jogo._id = String(identificador);
  }

  if (exigirId && !jogo._id) throw erro(400, "Campo obrigatorio em falta: _id.");
  if (exigirId && !jogo.name) throw erro(400, "Campo obrigatorio em falta: name.");

  ["autores", "editoras", "mecanicas", "premios"].forEach((campo) => {
    if (jogo[campo] === undefined) {
      if (exigirId) jogo[campo] = [];
      return;
    }
    if (!Array.isArray(jogo[campo])) {
      throw erro(400, `Campo ${campo} deve ser uma lista.`);
    }
  });

  ["year", "minPlayers", "maxPlayers", "playingTimeMinutes"].forEach((campo) => {
    if (jogo[campo] !== undefined) jogo[campo] = numero(jogo[campo], campo);
  });

  return jogo;
}

async function listar(query = {}) {
  const filtro = construirFiltro(query);
  const campos = query.editora
    ? "_id name year"
    : "_id name year category minPlayers";

  return Jogo.find(filtro).select(campos).sort({ name: 1 }).lean().exec();
}

function consultar(id) {
  return Jogo.findOne(filtroIdentificador(id)).lean().exec();
}

async function inserir(dados) {
  const jogo = prepararJogo(dados);
  const existente = await Jogo.exists(filtroIdentificador(jogo._id));
  if (existente) throw erro(400, "Ja existe um jogo com esse _id.");

  const criado = await Jogo.create(jogo);
  return criado.toObject();
}

async function atualizar(id, dados) {
  const jogo = prepararJogo(dados, false);

  if (jogo._id && String(jogo._id) !== String(id)) {
    throw erro(400, "Nao e permitido alterar o identificador do jogo.");
  }

  delete jogo._id;

  return Jogo.findOneAndUpdate(filtroIdentificador(id), { $set: jogo }, { new: true })
    .lean()
    .exec();
}

function remover(id) {
  return Jogo.findOneAndDelete(filtroIdentificador(id))
    .lean()
    .exec();
}

function listarAutores() {
  return Jogo.aggregate([
    { $sort: { name: 1 } },
    { $unwind: "$autores" },
    {
      $group: {
        _id: { id: "$autores.id", nome: "$autores.name" },
        jogos: { $push: { id: "$_id", nome: "$name" } },
      },
    },
    {
      $project: {
        _id: 0,
        id: "$_id.id",
        nome: "$_id.nome",
        jogos: 1,
      },
    },
    { $sort: { nome: 1 } },
  ]).exec();
}

function listarCategorias() {
  return Jogo.aggregate([
    { $sort: { name: 1 } },
    {
      $group: {
        _id: "$category",
        jogos: { $push: { id: "$_id", nome: "$name" } },
      },
    },
    {
      $project: {
        _id: 0,
        categoria: "$_id",
        jogos: 1,
      },
    },
    { $sort: { categoria: 1 } },
  ]).exec();
}

module.exports = {
  listar,
  consultar,
  inserir,
  atualizar,
  remover,
  listarAutores,
  listarCategorias,
};
