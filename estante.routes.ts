import { Router } from "express";
import { prisma } from "../lib/prisma";
import { autenticar, RequestAutenticada } from "../middlewares/auth";

export const estanteRoutes = Router();
estanteRoutes.use(autenticar); // toda rota de estante exige login

// RF12 — listar a estante do usuário logado, com filtro por status
estanteRoutes.get("/", async (req: RequestAutenticada, res) => {
  const { status } = req.query;

  const itens = await prisma.estanteItem.findMany({
    where: {
      usuarioId: req.usuarioId, // RN03: só os itens do próprio usuário
      status: status ? (String(status).toUpperCase() as any) : undefined,
    },
    include: { livro: true },
    orderBy: { atualizadoEm: "desc" },
  });

  return res.json(itens);
});

// RF13 — estatísticas da estante
estanteRoutes.get("/stats", async (req: RequestAutenticada, res) => {
  const itens = await prisma.estanteItem.findMany({ where: { usuarioId: req.usuarioId } });

  const lidos = itens.filter((i) => i.status === "LIDO");
  const notas = lidos.filter((i) => i.nota !== null).map((i) => i.nota as number);

  return res.json({
    total: itens.length,
    lidos: lidos.length,
    paginasLidas: itens.reduce((soma, i) => soma + i.paginaAtual, 0),
    notaMedia: notas.length ? Number((notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1)) : null,
  });
});

// RF04 — adicionar um livro (já existente no catálogo) à estante
estanteRoutes.post("/", async (req: RequestAutenticada, res) => {
  const { livroId, status } = req.body;

  if (!livroId) {
    return res.status(400).json({ erro: "livroId é obrigatório." });
  }

  const item = await prisma.estanteItem
    .create({
      data: { usuarioId: req.usuarioId as string, livroId, status: status ?? "QUERO_LER" },
      include: { livro: true },
    })
    .catch(() => null);

  if (!item) {
    // cai aqui se o livro não existir ou se já estiver na estante (RN03, @@unique)
    return res.status(409).json({ erro: "Não foi possível adicionar. O livro já está na sua estante ou não existe." });
  }

  return res.status(201).json(item);
});

// RF05, RF07, RF08, RF09, RF10 — atualizar status, página, nota e resenha
estanteRoutes.patch("/:id", async (req: RequestAutenticada, res) => {
  const { status, paginaAtual, nota, resenha } = req.body;

  const item = await prisma.estanteItem.findFirst({
    where: { id: req.params.id, usuarioId: req.usuarioId }, // RN03
    include: { livro: true },
  });

  if (!item) {
    return res.status(404).json({ erro: "Item não encontrado na sua estante." });
  }

  const statusFinal = status ?? item.status;

  // RN01: nota/resenha só valem se o status (atual ou novo) for LIDO
  if ((nota !== undefined || resenha !== undefined) && statusFinal !== "LIDO") {
    return res.status(400).json({ erro: "Só é possível avaliar um livro com status LIDO." });
  }

  // RN02: nota entre 1 e 5
  if (nota !== undefined && nota !== null && (nota < 1 || nota > 5)) {
    return res.status(400).json({ erro: "A nota deve estar entre 1 e 5." });
  }

  // RN04: página atual não pode passar do total de páginas do livro
  if (paginaAtual !== undefined && item.livro.totalPaginas && paginaAtual > item.livro.totalPaginas) {
    return res.status(400).json({ erro: `A página não pode ultrapassar ${item.livro.totalPaginas}.` });
  }

  const atualizado = await prisma.estanteItem.update({
    where: { id: item.id },
    data: { status, paginaAtual, nota, resenha },
    include: { livro: true },
  });

  return res.json(atualizado);
});

// RF05 — remover um livro da estante
estanteRoutes.delete("/:id", async (req: RequestAutenticada, res) => {
  const removido = await prisma.estanteItem
    .deleteMany({ where: { id: req.params.id, usuarioId: req.usuarioId } }); // RN03

  if (removido.count === 0) {
    return res.status(404).json({ erro: "Item não encontrado na sua estante." });
  }

  return res.status(204).send();
});
