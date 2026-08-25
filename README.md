# Estante API

Backend da plataforma de estante de livros. Node.js + Express + TypeScript + Prisma + PostgreSQL.

## Como rodar

1. Instale as dependências:
   ```
   npm install
   ```

2. Copie o arquivo de ambiente e preencha com seus dados:
   ```
   cp .env.example .env
   ```
   Edite `DATABASE_URL` com usuário, senha e nome do seu banco PostgreSQL local, e troque `JWT_SECRET` por uma string aleatória.

3. Crie as tabelas no banco a partir do schema:
   ```
   npx prisma migrate dev --name inicial
   ```
   Esse comando cria o banco (se não existir), aplica o schema de `prisma/schema.prisma` e gera o Prisma Client.

4. Rode o servidor em modo desenvolvimento:
   ```
   npm run dev
   ```
   A API sobe em `http://localhost:3333`.

5. (Opcional) Para inspecionar o banco visualmente:
   ```
   npm run prisma:studio
   ```

## Rotas

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| POST | `/auth/registrar` | não | Cria uma conta |
| POST | `/auth/login` | não | Login, retorna token JWT |
| GET | `/livros?busca=&genero=` | não | Busca livros no catálogo |
| POST | `/livros` | sim | Cria um livro novo no catálogo |
| POST | `/livros/:id/capa` | sim | Envia a imagem de capa (`multipart/form-data`, campo `capa`) |
| GET | `/estante?status=` | sim | Lista a estante do usuário logado |
| GET | `/estante/stats` | sim | Estatísticas da estante |
| POST | `/estante` | sim | Adiciona um livro do catálogo à estante |
| PATCH | `/estante/:id` | sim | Atualiza status, página, nota ou resenha |
| DELETE | `/estante/:id` | sim | Remove um livro da estante |
| GET | `/recomendacoes` | sim | Lista sugestões baseadas nos gêneros mais bem avaliados |
| POST | `/recomendacoes/:livroId/descartar` | sim | Descarta uma sugestão |

Rotas autenticadas esperam o header `Authorization: Bearer <token>` retornado no login.

## Próximos passos sugeridos

- Escrever testes automatizados das rotas (Jest + Supertest)
- Adicionar paginação em `/livros` e `/estante`
- Trocar o upload de capa local por um serviço de storage (S3, Cloudinary) antes de ir pra produção
