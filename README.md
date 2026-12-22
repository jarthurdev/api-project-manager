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

O projeto já possui os módulos `Users`, `Tasks` e `Database`, mas ainda não
implementa funcionalidades de domínio para tarefas.

## Usuários

O módulo Users permite cadastrar, listar, consultar e atualizar usuários:

- `POST /api/v1/users`
- `GET /api/v1/users`
- `GET /api/v1/users/:id`
- `PATCH /api/v1/users/:id`

O e-mail é único. IDs inválidos retornam `400`, usuários inexistentes retornam
`404` e conflitos de e-mail retornam `409`.
