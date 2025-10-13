// amgr-backend/src/db.ts
import { Pool, QueryResult } from "pg";
import dotenv from "dotenv";
dotenv.config();

/**
 * DATABASE_URL debe estar en .env, por ejemplo:
 * postgres://USUARIO:PASS@localhost:5432/app_mutual
 */
const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Falta la variable de entorno DATABASE_URL");
}

// Si más adelante desplegás en un proveedor que exige SSL, activalo con PGSSL=true
const ssl =
  process.env.PGSSL === "true"
    ? { rejectUnauthorized: false as const }
    : undefined;

export const pool = new Pool({
  connectionString,
  ssl,
});

/** Helper opcional para hacer consultas con tipado */
export async function query<T = any>(
  text: string,
  params?: any[]
): Promise<QueryResult<T>> {
  return pool.query<T>(text, params);
}

/** Log simple al iniciar (opcional) */
pool
  .connect()
  .then((client) => {
    return client
      .query("select 1;")
      .then(() => {
        console.log("[db] Conexión a Postgres OK");
        client.release();
      })
      .catch((e) => {
        client.release();
        console.error("[db] Error de conexión inicial:", e);
      });
  })
  .catch((e) => console.error("[db] No se pudo conectar al pool:", e));

/** Cierre ordenado del pool al apagar el proceso */
function shutdown() {
  pool
    .end()
    .then(() => {
      console.log("[db] Pool cerrado");
      process.exit(0);
    })
    .catch(() => process.exit(1));
}
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
