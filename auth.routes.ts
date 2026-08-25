import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";

export const authRoutes = Router();

// RF01 — cadastro de usuário
authRoutes.post("/registrar", async (req, res) => {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: "Nome, e-mail e senha são obrigatórios." });
  }

  const jaExiste = await prisma.usuario.findUnique({ where: { email } });
  if (jaExiste) {
    return res.status(409).json({ erro: "Já existe uma conta com esse e-mail." });
  }

  // RNF02: senha nunca é armazenada em texto puro
  const senhaHash = await bcrypt.hash(senha, 10);

  const usuario = await prisma.usuario.create({
    data: { nome, email, senhaHash },
    select: { id: true, nome: true, email: true, criadoEm: true },
  });

  return res.status(201).json(usuario);
});

// RF02 — login
authRoutes.post("/login", async (req, res) => {
  const { email, senha } = req.body;

  if (!email || !senha) {
    return res.status(400).json({ erro: "E-mail e senha são obrigatórios." });
  }

  const usuario = await prisma.usuario.findUnique({ where: { email } });
  const senhaValida = usuario && (await bcrypt.compare(senha, usuario.senhaHash));

  if (!usuario || !senhaValida) {
    // mensagem genérica de propósito: não revela se o e-mail existe ou não
    return res.status(401).json({ erro: "E-mail ou senha inválidos." });
  }

  const token = jwt.sign({ sub: usuario.id }, process.env.JWT_SECRET as string, {
    expiresIn: "7d",
  });

  return res.json({
    token,
    usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email },
  });
});
