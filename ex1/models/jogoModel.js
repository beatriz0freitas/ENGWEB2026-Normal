const mongoose = require("mongoose");

const collection = process.env.COLLECTION || "jogos";

const jogoSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
  },
  {
    strict: false,
    collection,
    id: false,
    versionKey: false,
  },
);

module.exports = mongoose.model("Jogo", jogoSchema);
