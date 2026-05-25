#!/bin/bash
set -e

echo "Mongo init: importar jogos para jogostabuleiro.jogos"
mongoimport \
  --db jogostabuleiro \
  --collection jogos \
  --drop \
  --file /datasets/jogos_conv.json \
  --jsonArray

echo "Mongo init: importar livros para leituras.livros"
mongoimport \
  --db leituras \
  --collection livros \
  --drop \
  --file /datasets/livros.json \
  --jsonArray
