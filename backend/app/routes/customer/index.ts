import express from "express";
import { CustomerAuthController } from "../../controller/customer-auth.controller";
import {
  ChangePasswordPayload,
  CustomerLoginPayload,
  CustomerRegisterPayload,
  UpdateProfilePayload,
} from "../../dto/auth.dto";
import { BasePaginationFilter } from "../../dto/pagination.dto";
import { vbody, vquery } from "~/common/middleware/validator";
import { rateLimit } from "~/common/middleware/rate-limit";
import { bindCtx } from "~/common/utils/bind";

const router = express.Router();
const ctrl = bindCtx(new CustomerAuthController());

router.post("/auth/register", rateLimit("register", 5, 60), vbody(CustomerRegisterPayload), ctrl.register);
router.post("/auth/login", rateLimit("customer-login", 10, 60), vbody(CustomerLoginPayload), ctrl.login);
router.get("/auth/me", ctrl.me);
router.patch("/auth/me", vbody(UpdateProfilePayload), ctrl.updateProfile);
router.patch("/auth/password", vbody(ChangePasswordPayload), ctrl.changePassword);
router.get("/orders", vquery(BasePaginationFilter), ctrl.orders);
router.get("/orders/:code", ctrl.order);

export const CustomerRoutes = router;
