const express = require("express");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const mongoose = require("mongoose");

const livrosRoutes = require("./routes/livrosRoutes");

const database = process.env.DATABASE || "leituras";
const mongoPort = process.env.MONGO_PORT || "27017";
const mongoDB =
  process.env.MONGODB_URI || `mongodb://127.0.0.1:${mongoPort}/${database}`;

mongoose.set("strictQuery", false);
mongoose
  .connect(mongoDB)
  .then(() => console.log(`MongoDB: ligado a ${mongoDB}`))
  .catch((err) => console.error("MongoDB: erro de ligacao:", err.message));

const app = express();

// CORS middleware (executar antes de todas as rotas)
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

app.use(logger("dev"));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Rotas da API
app.use("/", livrosRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: "Rota inexistente", rota: req.originalUrl });
});

module.exports = app;
