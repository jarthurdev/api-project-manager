# Project Manager API

API construída com NestJS, TypeScript, MongoDB e Mongoose.

## Requisitos

- Node.js 20.11 ou superior
- MongoDB

## Configuração

Instale as dependências:

```bash
npm install
```

Copie `.env.example` para `.env` e ajuste as variáveis:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/project-manager
```

`MONGODB_URI` é obrigatória. A aplicação carrega as variáveis do arquivo `.env`
e falha explicitamente caso a URI não esteja configurada.

## Execução

```bash
npm run start:dev
```

## Docker

Com Docker Compose, construa a imagem e inicie a API e o MongoDB:

```bash
docker compose up --build
```

A API usa `mongo` como hostname do banco dentro da rede Compose. Os dados do
MongoDB ficam persistidos no volume `mongodb_data`.

O projeto possui os módulos `Users`, `Tasks` e `Database`.

## Usuários

O módulo Users permite cadastrar, listar, consultar e atualizar usuários:

- `POST /api/v1/users`
- `GET /api/v1/users`
- `GET /api/v1/users/:id`
- `PATCH /api/v1/users/:id`

O e-mail é único. IDs inválidos retornam `400`, usuários inexistentes retornam
`404` e conflitos de e-mail retornam `409`.

## Tarefas

O módulo Tasks permite criar, listar, consultar, atualizar e remover tarefas:

- `POST /api/v1/tasks`
- `GET /api/v1/tasks`
- `GET /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id`
- `DELETE /api/v1/tasks/:id`
- `PATCH /api/v1/tasks/:id/status`
- `PATCH /api/v1/tasks/:id/progress`
- `PATCH /api/v1/tasks/:id/participants`

Toda tarefa exige um criador e ao menos um participante existente. Status e
progresso são validados e atualizados pelos endpoints específicos; a atualização
geral não altera status, progresso, criador ou participantes.
