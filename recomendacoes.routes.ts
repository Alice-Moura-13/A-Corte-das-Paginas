import { Router } from "express";
import { prisma } from "../lib/prisma";
import { autenticar, RequestAutenticada } from "../middlewares/auth";

export const recomendacoesRoutes = Router();
recomendacoesRoutes.use(autenticar);

// RF14, RF15 — sugere livros dos gêneros que o usuário mais gostou (nota >= 4),
// excluindo o que já está na estante dele e o que ele já descartou (RN05, RN06, RN07)
recomendacoesRoutes.get("/", async (req: RequestAutenticada, res) => {
  const usuarioId = req.usuarioId as string;

  const itensBemAvaliados = await prisma.estanteItem.findMany({
    where: { usuarioId, status: "LIDO", nota: { gte: 4 } },
    include: { livro: true },
  });

  const generosPreferidos = [...new Set(itensBemAvaliados.map((i) => i.livro.genero))];

  if (generosPreferidos.length === 0) {
    return res.json({ recomendacoes: [], motivo: "Avalie alguns livros lidos com nota alta para receber sugestões." });
  }

  const [naEstante, descartados] = await Promise.all([
    prisma.estanteItem.findMany({ where: { usuarioId }, select: { livroId: true } }),
    prisma.recomendacaoDescartada.findMany({ where: { usuarioId }, select: { livroId: true } }),
  ]);

  const idsParaExcluir = [...naEstante, ...descartados].map((i) => i.livroId);

  const recomendacoes = await prisma.livro.findMany({
    where: {
      genero: { in: generosPreferidos },
      id: { notIn: idsParaExcluir },
    },
    take: 10,
  });

  return res.json({ recomendacoes, baseadoEmGeneros: generosPreferidos });
});

// RF16 — descartar uma recomendação (não deve reaparecer)
recomendacoesRoutes.post("/:livroId/descartar", async (req: RequestAutenticada, res) => {
  await prisma.recomendacaoDescartada
    .create({ data: { usuarioId: req.usuarioId as string, livroId: req.params.livroId } })
    .catch(() => null); // já descartado antes: RN07, ignora silenciosamente

  return res.status(204).send();
});
