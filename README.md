# 🐾 ONG Mãos e Patas — API

API REST da **ONG Mãos e Patas de Naviraí**: animais para adoção, solicitações de adoção, usuários, endereços, fotos e características.

Construída com **Bun + Elysia**, **Prisma 7** e **PostgreSQL**, com validação por **Zod**, autenticação **JWT** e documentação **OpenAPI** gerada automaticamente.

> 🔗 O front-end (Next.js) está em [KevinWillyan456/ong-maos-e-patas](https://github.com/KevinWillyan456/ong-maos-e-patas).

---

## 🧰 Tecnologias

| Camada         | Ferramenta                                                    |
| -------------- | ------------------------------------------------------------- |
| Runtime        | **[Bun](https://bun.sh/)**                                    |
| Framework HTTP | **[Elysia](https://elysiajs.com/)**                           |
| ORM            | **[Prisma 7](https://www.prisma.io/)** (`@prisma/adapter-pg`) |
| Banco          | **PostgreSQL** (compatível com Neon)                          |
| Validação      | **[Zod 4](https://zod.dev/)**                                 |
| Auth           | **JWT** (`jsonwebtoken`) + **bcryptjs**                       |
| Docs           | **@elysiajs/openapi**                                         |
| Estilo         | **ESLint** + TypeScript                                       |

---

## 🏗️ Arquitetura

O fluxo de uma requisição segue camadas bem separadas, com injeção de dependências via _container_ (`src/dependencies`):

```
routes  →  controllers  →  services  →  repositories / DAOs  →  Prisma (PostgreSQL)
```

- **routes**: definem métodos, schemas Zod (`body`, `params`, `query`) e middlewares de autorização.
- **controllers**: traduzem HTTP em chamadas de service e formatam a resposta.
- **services**: regras de negócio (ex.: aprovar uma solicitação recusa as demais pendentes).
- **repositories / DAOs**: acesso ao Prisma.
- **middlewares**: `requireAuth`, `requireAdmin`, `requireOwnershipOrAdmin`, `requireSelfOrAdmin`.

```
src/
├── configs/          # ROUTES / SUB_ROUTES e configurações
├── controllers/      # Entrada HTTP por recurso
├── daos/             # Consultas ao banco
├── database/         # Instância do Prisma Client
├── dependencies/     # Container de injeção (singletons)
├── enums/            # HttpStatusCode, TipoRecurso
├── mappers/          # Saída de dados (ex.: usuário sem senha)
├── middlewares/      # authPlugin, guards de autorização
├── repositories/     # Acesso a dados
├── routes/           # Plugins Elysia por recurso
├── schemas/          # Schemas Zod (validação + tipos)
├── services/         # Regras de negócio
├── types/            # Tipos auxiliares
├── utils/            # HandleError, HandleSuccess, JWT
└── index.ts          # Criação do app, CORS, erros, OpenAPI e listen
```

---

## ✅ Pré-requisitos

- **[Bun](https://bun.sh/)** 1.x
- Um banco **PostgreSQL** (local ou [Neon](https://neon.tech/))

---

## 🚀 Como rodar

```bash
# 1. Instale as dependências
bun install

# 2. Configure o ambiente
cp .env.example .env
# edite o .env com a sua DATABASE_URL e um JWT_SECRET seguro

# 3. Gere o Prisma Client
bun run generate

# 4. Aplique as migrações
bun run migrate

# 5. (Opcional) Popule com animais de exemplo
bun run seed

# 6. Suba o servidor
bun run dev
```

- API: **http://localhost:5555**
- Documentação (Swagger/OpenAPI): **http://localhost:5555/openapi**
- Health check: **http://localhost:5555/health**

### Variáveis de ambiente

| Variável       | Obrigatória | Descrição                                                       |
| -------------- | ----------- | --------------------------------------------------------------- |
| `DATABASE_URL` | sim         | Connection string do PostgreSQL                                 |
| `PORT`         | não         | Porta do servidor (padrão `5555`)                               |
| `FRONTEND_URL` | não         | Origem liberada no CORS (padrão `http://localhost:3000`)        |
| `JWT_SECRET`   | sim         | Segredo para assinar os tokens — use um valor forte em produção |

---

## 📜 Scripts

| Comando               | Descrição                        |
| --------------------- | -------------------------------- |
| `bun run dev`         | Servidor com `--watch`           |
| `bun run build`       | Build para `./dist`              |
| `bun run start`       | Executa o build em modo produção |
| `bun test`            | Testes com o runner do Bun       |
| `bun run check`       | Tipos + lint                     |
| `bun run check:types` | `tsc --noEmit`                   |
| `bun run check:lint`  | ESLint                           |
| `bun run generate`    | `prisma generate`                |
| `bun run migrate`     | `prisma migrate dev`             |
| `bun run studio`      | Prisma Studio                    |
| `bun run reset`       | Recria o banco do zero           |
| `bun run seed`        | Popula animais de exemplo        |

> O `seed` **apaga todos os animais** (`deleteMany`) antes de recriar os dados de exemplo. Não rode em produção.

---

## 🔐 Autenticação e permissões

Rotas protegidas esperam o header:

```
Authorization: Bearer <token>
```

O token é retornado por `POST /auth/register` e `POST /auth/login` e contém o `id` e o `tipo` do usuário (`ADOTANTE` ou `ADMIN`).

### Criando o primeiro administrador

O cadastro público cria apenas `ADOTANTE`. Depois de registrar a conta, promova-a:

```sql
UPDATE usuarios SET tipo = 'ADMIN' WHERE email = 'seu@email.com';
```

Ou use o Prisma Studio (`bun run studio`) e edite o campo `tipo`. No front-end, o painel `/admin` passa a liberar o acesso.

---

## 🌐 Endpoints

### Autenticação

| Método | Rota             | Acesso      |
| ------ | ---------------- | ----------- |
| `POST` | `/auth/register` | Público     |
| `POST` | `/auth/login`    | Público     |
| `GET`  | `/auth/me`       | Autenticado |

### Animais

| Método   | Rota           | Acesso                        |
| -------- | -------------- | ----------------------------- |
| `GET`    | `/animais`     | Autenticado (inclui adotados) |
| `GET`    | `/animais/:id` | Autenticado                   |
| `POST`   | `/animais`     | Autenticado                   |
| `PATCH`  | `/animais/:id` | Dono ou ADMIN                 |
| `DELETE` | `/animais/:id` | Dono ou ADMIN                 |

### Adoção (público)

| Método | Rota         | Acesso                               |
| ------ | ------------ | ------------------------------------ |
| `GET`  | `/adopt`     | Público — apenas animais disponíveis |
| `GET`  | `/adopt/:id` | Público                              |

Filtros de `GET /adopt`: `page`, `limit` (máx. 100), `nome`, `especie`, `genero`, `porte` e `faixa_etaria` (`CUB`, `ADULT`, `ELDERLY`).

### Solicitações de adoção

| Método  | Rota                               | Acesso                            |
| ------- | ---------------------------------- | --------------------------------- |
| `POST`  | `/adopt/:id/solicitacao`           | Autenticado                       |
| `GET`   | `/adopt/solicitacoes/minhas`       | Autenticado                       |
| `PATCH` | `/adopt/solicitacoes/:id/cancelar` | Autenticado (dono da solicitação) |
| `GET`   | `/adopt/solicitacoes`              | ADMIN (filtro `status`)           |
| `PATCH` | `/adopt/solicitacoes/:id/aprovar`  | ADMIN                             |
| `PATCH` | `/adopt/solicitacoes/:id/recusar`  | ADMIN                             |

Ao aprovar uma solicitação, o animal recebe `adotado_em` e as demais solicitações pendentes do mesmo animal são recusadas. O cancelamento mantém o histórico do pedido.

### Usuários

| Método   | Rota                           | Acesso                   |
| -------- | ------------------------------ | ------------------------ |
| `POST`   | `/usuarios`                    | Público                  |
| `GET`    | `/usuarios`                    | ADMIN                    |
| `GET`    | `/usuarios/:id`                | Próprio usuário ou ADMIN |
| `PATCH`  | `/usuarios/:id`                | Próprio usuário ou ADMIN |
| `DELETE` | `/usuarios/:id`                | Próprio usuário ou ADMIN |
| `GET`    | `/usuarios/check-email/:email` | ADMIN                    |

### Imagens

| Método   | Rota                           | Acesso                   |
| -------- | ------------------------------ | ------------------------ |
| `GET`    | `/imagens`                     | Autenticado              |
| `GET`    | `/imagens/:id`                 | Autenticado              |
| `GET`    | `/imagens/animal/:animal_id`   | Autenticado              |
| `GET`    | `/imagens/usuario/:usuario_id` | Próprio usuário ou ADMIN |
| `POST`   | `/imagens`                     | Autenticado              |
| `PATCH`  | `/imagens/:id`                 | Dono ou ADMIN            |
| `DELETE` | `/imagens/:id`                 | Dono ou ADMIN            |

### Características

| Método   | Rota                                 | Acesso                  |
| -------- | ------------------------------------ | ----------------------- |
| `GET`    | `/caracteristicas`                   | Autenticado             |
| `GET`    | `/caracteristicas/:id`               | Autenticado             |
| `GET`    | `/caracteristicas/animal/:animal_id` | Autenticado             |
| `POST`   | `/caracteristicas`                   | Autenticado             |
| `PATCH`  | `/caracteristicas/:id`               | Dono do animal ou ADMIN |
| `DELETE` | `/caracteristicas/:id`               | Dono do animal ou ADMIN |

### Endereços

| Método   | Rota                             | Acesso                   |
| -------- | -------------------------------- | ------------------------ |
| `GET`    | `/enderecos`                     | ADMIN                    |
| `GET`    | `/enderecos/:id`                 | Dono ou ADMIN            |
| `GET`    | `/enderecos/usuario/:usuario_id` | Próprio usuário ou ADMIN |
| `POST`   | `/enderecos`                     | Autenticado              |
| `PATCH`  | `/enderecos/:id`                 | Dono ou ADMIN            |
| `DELETE` | `/enderecos/:id`                 | Dono ou ADMIN            |

### Utilitários

| Método | Rota       | Acesso  |
| ------ | ---------- | ------- |
| `GET`  | `/health`  | Público |
| `GET`  | `/openapi` | Público |

---

## 📦 Formato das respostas

Sucesso:

```json
{
  "success": true,
  "data": { "id": "…", "nome": "Max" },
  "status": 200
}
```

Listagens paginadas:

```json
{
  "success": true,
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 42, "totalPages": 5 }
}
```

Erro:

```json
{
  "success": false,
  "error": "Animal não encontrado"
}
```

Erros de validação retornam **422** com `details` e `fields`:

```json
{
  "success": false,
  "error": "Erro de validação",
  "details": [{ "campo": "nome", "mensagem": "Campo obrigatório" }],
  "fields": ["nome"]
}
```

---

## 🗃️ Modelo de dados

| Modelo                 | Descrição                                                                               |
| ---------------------- | --------------------------------------------------------------------------------------- |
| `Animal`               | Nome, espécie, gênero, porte, raça, idade, descrição e `adotado_em` (nulo = disponível) |
| `Usuario`              | Nome, e-mail único, senha com hash, telefone e `tipo` (`ADOTANTE`/`ADMIN`)              |
| `SolicitacaoAdocao`    | Pedido com status (`PENDENTE`, `APROVADA`, `RECUSADA`, `CANCELADA`), motivo e decisão   |
| `Endereco`             | Endereço do usuário, apagado junto com a conta                                          |
| `Imagem`               | URL de foto vinculada a um usuário e/ou animal                                          |
| `CaracteristicaAnimal` | Itens como “Vacinado”, “Castrado”, “Vermifugado”                                        |

Enums: `AnimalEspecie` (inclui `CACHORRO`, `GATO`, `PASSARO`, `ROEDOR`, `REPTIL`, `PEIXE`, `AVE`, `OUTRO`), `AnimalGenero`, `AnimalPorte` e `SolicitacaoAdocaoStatus`.

Regras de exclusão relevantes:

- Excluir um animal remove suas características e solicitações, mas **deixa as imagens órfãs** (`Imagem.animal_id` vira `NULL`). O front-end apaga as fotos antes do animal.
- Excluir um usuário apaga o endereço e **anonimiza** suas solicitações (`usuario_id = NULL`), preservando o histórico da ONG.

---

## 🔄 CORS

Liberado para a origem definida em `FRONTEND_URL` (padrão `http://localhost:3000`), com credenciais e os métodos `GET`, `POST`, `PUT`, `PATCH`, `DELETE` e `OPTIONS`.

---

## ⚠️ Limitações conhecidas

- **Sem upload de arquivos**: imagens são cadastradas apenas por URL (`POST /imagens`).
- A ordem das imagens de um animal não é persistida.
- Não há testes automatizados de integração além do runner configurado.

---

<div align="center">

Feito com 🐶🐱 para a **ONG Mãos e Patas de Naviraí**.

</div>
