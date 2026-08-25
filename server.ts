import "dotenv/config";
import express from "express";
import cors from "cors";
import { authRoutes } from "./routes/auth.routes";
import { livrosRoutes } from "./routes/livros.routes";
import { estanteRoutes } from "./routes/estante.routes";
import { recomendacoesRoutes } from "./routes/recomendacoes.routes";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static("uploads")); // serve as capas enviadas (RF06)

app.use("/auth", authRoutes);
app.use("/livros", livrosRoutes);
app.use("/estante", estanteRoutes);
app.use("/recomendacoes", recomendacoesRoutes);

app.get("/", (_req, res) => res.json({ status: "estante-api no ar" }));

const porta = process.env.PORT || 3333;
app.listen(porta, () => console.log(`Servidor rodando em http://localhost:${porta}`));
