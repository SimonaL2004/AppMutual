import { Router } from "express";
import { pool } from "../db";
const router = Router();

router.post("/", async (req, res, next) => {
  try {
    const { service_code, lat, lon, accuracy_m } = req.body || {};
    if (!["bomberos","policia","hospital"].includes(service_code))
      return res.status(400).json({ error: "invalid_service_code" });

    await pool.query(
      `INSERT INTO call_intents (service_code, lat, lon, accuracy_m)
       VALUES ($1,$2,$3,$4)`,
      [service_code, lat, lon, accuracy_m ?? null]
    );
    res.status(201).json({ ok: true });
  } catch (e) { next(e); }
});

export default router;
