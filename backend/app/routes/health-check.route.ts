import express from "express";

const router = express.Router();

router.get("/health-check", (_, res) => {
  return res.send({ status: "ok" });
});

export const HealthCheckRoutes = router;
