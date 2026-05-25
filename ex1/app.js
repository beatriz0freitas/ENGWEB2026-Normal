const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const mongoose = require("mongoose");

const jogosRoutes = require("./routes/jogosRoutes");

const database = process.env.DATABASE || "jogostabuleiro";
const mongoPort = process.env.MONGO_PORT || "27017";
const mongoDB =
  process.env.MONGODB_URI || `mongodb://127.0.0.1:${mongoPort}/${database}`;

mongoose.set("strictQuery", false);
mongoose
  .connect(mongoDB)
  .then(() => console.log(`MongoDB: ligado a ${mongoDB}`))
  .catch((err) => console.error("MongoDB: erro de ligacao:", err.message));

const app = express();

app.use(logger("dev"));
app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

app.use("/", jogosRoutes);

app.use((req, res) => {
  res.status(404).json({ erro: "Rota inexistente", rota: req.originalUrl });
});

module.exports = app;
