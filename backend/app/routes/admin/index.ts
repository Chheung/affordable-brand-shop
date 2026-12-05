import express from "express";
import multer from "multer";
import { AuthController } from "../../controller/auth.controller";
import { DashboardController } from "../../controller/dashboard.controller";
import { ProductController } from "../../controller/product.controller";
import { CategoryController } from "../../controller/category.controller";
import { BrandController } from "../../controller/brand.controller";
import { OrderController } from "../../controller/order.controller";
import { CustomerController } from "../../controller/customer.controller";
import { CouponController } from "../../controller/coupon.controller";
import { UploadController } from "../../controller/upload.controller";
import { AdminUserController } from "../../controller/admin-user.controller";
import { AdminLoginPayload } from "../../dto/auth.dto";
import {
  AdminProductFilter,
  CreateProductPayload,
  UpdateProductPayload,
} from "../../dto/product.dto";
import {
  CatalogListFilter,
  CreateBrandPayload,
  CreateCategoryPayload,
  UpdateBrandPayload,
  UpdateCategoryPayload,
} from "../../dto/catalog.dto";
import {
  AdminOrderFilter,
  UpdateOrderStatusPayload,
  UpdatePaymentStatusPayload,
} from "../../dto/order.dto";
import { AdminCustomerFilter } from "../../dto/customer.dto";
import { CreateCouponPayload, UpdateCouponPayload } from "../../dto/coupon.dto";
import { CreateAdminPayload, UpdateAdminPayload } from "../../dto/admin.dto";
import { vbody, vquery } from "~/common/middleware/validator";
import { superOnly } from "~/common/middleware/auth";
import { rateLimit } from "~/common/middleware/rate-limit";
import { bindCtx } from "~/common/utils/bind";

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 8 * 1024 * 1024 },
});

const auth = bindCtx(new AuthController());
const dashboard = bindCtx(new DashboardController());
const product = bindCtx(new ProductController());
const category = bindCtx(new CategoryController());
const brand = bindCtx(new BrandController());
const order = bindCtx(new OrderController());
const customer = bindCtx(new CustomerController());
const coupon = bindCtx(new CouponController());
const uploader = bindCtx(new UploadController());
const adminUser = bindCtx(new AdminUserController());

/* ------------------------------------------------------ */
/*                          Auth                          */
/* ------------------------------------------------------ */
router.post("/auth/login", rateLimit("admin-login", 10, 60), vbody(AdminLoginPayload), auth.login);
router.get("/auth/me", auth.me);

router.get("/dashboard", dashboard.overview);

/* ------------------------------------------------------ */
/*                         Catalog                        */
/* ------------------------------------------------------ */
router.get("/products", vquery(AdminProductFilter), product.list);
router.post("/products", vbody(CreateProductPayload), product.create);
router.get("/products/:id(\\d+)", product.getDetail);
router.patch("/products/:id(\\d+)", vbody(UpdateProductPayload), product.update);
router.delete("/products/:id(\\d+)", product.remove);

router.get("/categories", vquery(CatalogListFilter), category.list);
router.post("/categories", vbody(CreateCategoryPayload), category.create);
router.get("/categories/:id(\\d+)", category.getDetail);
router.patch("/categories/:id(\\d+)", vbody(UpdateCategoryPayload), category.update);
router.delete("/categories/:id(\\d+)", category.remove);

router.get("/brands", vquery(CatalogListFilter), brand.list);
router.post("/brands", vbody(CreateBrandPayload), brand.create);
router.get("/brands/:id(\\d+)", brand.getDetail);
router.patch("/brands/:id(\\d+)", vbody(UpdateBrandPayload), brand.update);
router.delete("/brands/:id(\\d+)", brand.remove);

router.post("/uploads/image", upload.single("file"), uploader.image);

/* ------------------------------------------------------ */
/*                          Sales                         */
/* ------------------------------------------------------ */
router.get("/orders", vquery(AdminOrderFilter), order.list);
router.get("/orders/:id(\\d+)", order.getDetail);
router.patch("/orders/:id(\\d+)/status", vbody(UpdateOrderStatusPayload), order.updateStatus);
router.patch("/orders/:id(\\d+)/payment", vbody(UpdatePaymentStatusPayload), order.updatePayment);

router.get("/customers", vquery(AdminCustomerFilter), customer.list);
router.get("/customers/:id(\\d+)", customer.getDetail);
router.post("/customers/:id(\\d+)/block", customer.block);
router.post("/customers/:id(\\d+)/unblock", customer.unblock);

router.get("/coupons", coupon.list);
router.post("/coupons", vbody(CreateCouponPayload), coupon.create);
router.patch("/coupons/:id(\\d+)", vbody(UpdateCouponPayload), coupon.update);
router.delete("/coupons/:id(\\d+)", coupon.remove);

/* ------------------------------------------------------ */
/*                          Staff                         */
/* ------------------------------------------------------ */
router.get("/admins", superOnly, adminUser.list);
router.post("/admins", superOnly, vbody(CreateAdminPayload), adminUser.create);
router.patch("/admins/:id(\\d+)", superOnly, vbody(UpdateAdminPayload), adminUser.update);
router.delete("/admins/:id(\\d+)", superOnly, adminUser.remove);

export const AdminRoutes = router;
