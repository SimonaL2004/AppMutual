import express, { Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import dotenv from "dotenv";
dotenv.config();

const app = express();

// ---- middlewares
app.use(helmet());
app.use(express.json());

// CORS: acepta una lista de orígenes del .env o todos si no hay
const corsList = process.env.CORS_ORIGIN?.split(",").map(s => s.trim()).filter(Boolean);
app.use(
  cors({
    origin: corsList && corsList.length > 0 ? corsList : true, // <- true = permitir todos
  })
);

// ---- rutas mínimas
app.get("/health", (_req: Request, res: Response) => {
  res.json({ ok: true });
});

app.post("/touch", (_req: Request, res: Response) => {
  res.status(201).json({ connected: true, at: new Date().toISOString() });
});

// ---- levantar
const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`API running → http://localhost:${port}`);
});
