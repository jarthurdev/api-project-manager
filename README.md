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
implementa schemas, controllers, services ou funcionalidades de domínio.
