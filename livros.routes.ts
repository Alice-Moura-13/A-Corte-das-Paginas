import { Router } from "express";
import multer from "multer";
import path from "path";
import { prisma } from "../lib/prisma";
import { autenticar, RequestAutenticada } from "../middlewares/auth";

export const livrosRoutes = Router();

// RF06: upload de imagem de capa — salva em disco local por enquanto.
// Pra produção, trocar por um serviço de storage (S3, Cloudinary etc.) sem mudar as rotas.
const upload = multer({
  storage: multer.diskStorage({
    destination: "uploads/capas",
    filename: (_req, file, cb) => {
      const nomeUnico = `${Date.now()}-${Math.round(Math.random() * 1e9)}${path.extname(file.originalname)}`;
      cb(null, nomeUnico);
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const permitido = ["image/jpeg", "image/png", "image/webp"].includes(file.mimetype);
    cb(permitido ? null : new Error("Formato de imagem não suportado."), permitido);
  },
});

// RF11, RF12 — buscar/filtrar livros do catálogo (por título, autor ou gênero)
livrosRoutes.get("/", async (req, res) => {
  const { busca, genero } = req.query;

  const livros = await prisma.livro.findMany({
    where: {
      AND: [
        genero ? { genero: String(genero) } : {},
        busca
          ? {
              OR: [
                { titulo: { contains: String(busca), mode: "insensitive" } },
                { autor: { contains: String(busca), mode: "insensitive" } },
              ],
            }
          : {},
      ],
    },
    orderBy: { titulo: "asc" },
  });

  return res.json(livros);
});

// RF04 — cria um livro novo no catálogo (usado quando o livro ainda não existe)
livrosRoutes.post("/", autenticar, async (req, res) => {
  const { titulo, autor, genero, sinopse, ano, totalPaginas } = req.body;

  if (!titulo || !autor || !genero) {
    return res.status(400).json({ erro: "Título, autor e gênero são obrigatórios." });
  }

  const livro = await prisma.livro.create({
    data: { titulo, autor, genero, sinopse, ano, totalPaginas },
  });

  return res.status(201).json(livro);
});

// RF06 — envia/atualiza a capa de um livro do catálogo
livrosRoutes.post("/:id/capa", autenticar, upload.single("capa"), async (req: RequestAutenticada, res) => {
  if (!req.file) {
    return res.status(400).json({ erro: "Nenhuma imagem enviada." });
  }

  const capaUrl = `/uploads/capas/${req.file.filename}`;

  const livro = await prisma.livro
    .update({ where: { id: req.params.id }, data: { capaUrl } })
    .catch(() => null);

  if (!livro) {
    return res.status(404).json({ erro: "Livro não encontrado." });
  }

  return res.json(livro);
});
