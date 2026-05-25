const mongoose = require("mongoose");

const collection = process.env.COLLECTION || "livros";

const livroSchema = new mongoose.Schema(
  {
    titulo: { type: String, required: true, trim: true },
    autor: { type: String, required: true, trim: true },
    paginas: { type: Number, required: true, min: 1 },
    genero: { type: String, required: true, trim: true },
    lido: { type: Boolean, default: false },
  },
  {
    collection,
    versionKey: false,
  },
);

module.exports = mongoose.model("Livro", livroSchema);
