# ENGWEB2026-Normal

Ana Beatriz Freitas | a106853

Resolução do exame de época normal de Engenharia Web.

##### Estrutura do Repositório

- `ex1/`: API de dados dos jogos de tabuleiro, em Express/Mongoose, porta `17000`.
- `ex2/api/`: API da lista de leituras, em Express/Mongoose, porta `19020`.
- `ex2/frontend/`: servidor Nginx para servir o `index.html` fornecido, porta `19021`.
- `datasets/`: datasets para importação em MongoDB.
- `scripts/`: script de preparação do dataset de jogos.
- `jogos.json`: ficheiro original de dados dos jogos.
- `index.html`: interface Vue.js fornecida para o exercício 2.
- `docker-compose.yml`: orquestração dos serviços.
- `init-mongo.sh`: script de inicialização do MongoDB.

## Persistência de Dados

### Bases de Dados

A persistência é feita em MongoDB, executado em Docker sem porta publicada para o exterior. As aplicações acedem ao MongoDB através do serviço `mongodb` definido em `docker-compose.yml`.

Bases de dados utilizadas:

- `jogostabuleiro`: base de dados do exercício 1
  - Coleção `jogos`: registos dos jogos de tabuleiro
- `leituras`: base de dados do exercício 2
  - Coleção `livros`: registos da lista de leitura

### Transformação do Dataset (Exercício 1)

O ficheiro original `jogos.json` é preservado no repositório. O script `scripts/preparar_dataset.py` gera o ficheiro tratado `datasets/jogos_conv.json`, que é o importado para MongoDB.

**Transformações realizadas:**

- O campo original `id` é renomeado para `_id` para preservar IDs semânticos como `catan` no `mongoimport`

**Validações e correções aplicadas:**

- Validação de JSON UTF-8 com parser `json.load`
- Validação dos campos inteiros: `year`, `minPlayers`, `maxPlayers`, `playingTimeMinutes`
- Validação da unicidade de `_id` antes da escrita (abortando em caso de duplicados)
- Confirmação de que o mesmo ID de editora e mecânica tem sempre o mesmo nome
- Preservação de arrays vazios, incluindo `premios: []`
- Confirmação de que todos os documentos contêm o campo `premios`

### Modelo de Dados (Exercício 2)

A coleção `livros` é inicializada com `datasets/livros.json` contendo 10 registos exemplificativos.

**Modelo:**

```javascript
{
  titulo: String (obrigatório),
  autor: String (obrigatório),
  paginas: Number (obrigatório, > 0),
  genero: String (obrigatório),
  lido: Boolean (padrão: false)
}
```

## Setup de Bases de Dados

### Inicialização Automática

O setup é feito automaticamente pelo Docker Compose:

- O serviço `mongodb` cria o servidor MongoDB
- O script `init-mongo.sh` é executado automaticamente:
  - Importa `datasets/jogos_conv.json` para `jogostabuleiro.jogos`
  - Importa `datasets/livros.json` para `leituras.livros`
- As APIs usam variáveis de ambiente definidas em `.env` e `docker-compose.yml`

### Procedimentos Manuais

**Regenerar o dataset preparado:**

```bash
python3 scripts/preparar_dataset.py
```

Este comando escreve `datasets/jogos_conv.json` e mostra uma mensagem de sucesso no terminal.

**Arrancar todos os serviços:**

```bash
docker compose up -d --build
```

**Recomeçar com importação limpa (base de dados nova):**

```bash
docker compose down -v
docker compose up -d --build
```

**Confirmar importação da base de dados:**

```bash
docker compose exec -T mongodb mongosh jogostabuleiro --quiet --eval "db.jogos.countDocuments()"
docker compose exec -T mongodb mongosh leituras --quiet --eval "db.livros.countDocuments()"
```

## Respostas Textuais Pedidas (Exercício 1)

As queries MongoDB estão em `ex1/queries.txt`.

## Instruções de Execução das Aplicações

### Exercício 1: API de Jogos de Tabuleiro

- **API**: `http://localhost:17000`
- **Swagger**: `http://localhost:17000/api-docs`
- **Porta**: `17000`

**Rotas disponíveis:**

```text
GET    /jogos              - Lista todos os jogos (campos: id, name, year, category, minPlayers)
GET    /jogos/:id          - Detalhes de um jogo específico (todos os campos)
GET    /jogos?editora=EEEE - Jogos de uma editora específica
GET    /autores            - Lista de autores com seus jogos
GET    /categorias         - Lista de categorias com seus jogos
POST   /jogos              - Adiciona um novo jogo
PUT    /jogos/:id          - Altera um jogo existente
DELETE /jogos/:id          - Elimina um jogo
GET    /api-docs           - Interface Swagger
```

### Exercício 2: API e Interface de Livros

- **API**: `http://localhost:19020/api/livros`
- **Interface Web**: `http://localhost:19021`
- **Porta API**: `19020`
- **Porta Frontend**: `19021`

**Rotas da API:**

```text
GET    /api/livros              - Lista todos os livros
GET    /api/livros?search=X     - Pesquisa por título ou autor
POST   /api/livros              - Adiciona um novo livro
PUT    /api/livros/:id          - Marca como lido/por ler
DELETE /api/livros/:id          - Remove um livro
```

**Interface Web:**

A interface web em `http://localhost:19021` permite visualizar lista de livros, adicionar novos livros, marcar livros como lidos, pesquisar livros e eliminar livros.
