import express from "express";
import { HealthCheckRoutes } from "./health-check.route";
import { PublicRoutes } from "./public";
import { CustomerRoutes } from "./customer";
import { AdminRoutes } from "./admin";
import { authMiddleware } from "~/common/middleware/auth";
import { customerAuthMiddleware } from "~/common/middleware/customer-auth";

const router = express.Router();

router.use(HealthCheckRoutes);
router.use("/public", PublicRoutes);
router.use("/customer", customerAuthMiddleware, CustomerRoutes);
router.use("/admin", authMiddleware, AdminRoutes);

export default router;
