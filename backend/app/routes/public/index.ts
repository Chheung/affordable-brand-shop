import express from "express";
import { ShopController } from "../../controller/shop.controller";
import { ShopProductFilter } from "../../dto/product.dto";
import { CartLookupPayload, CheckoutPayload, TrackOrderFilter } from "../../dto/order.dto";
import { ValidateCouponPayload } from "../../dto/coupon.dto";
import { vbody, vquery } from "~/common/middleware/validator";
import { optionalCustomer } from "~/common/middleware/customer-auth";
import { rateLimit } from "~/common/middleware/rate-limit";
import { bindCtx } from "~/common/utils/bind";

const router = express.Router();
const ctrl = bindCtx(new ShopController());

router.get("/config", ctrl.config);
router.get("/home", ctrl.home);
router.get("/categories", ctrl.categories);
router.get("/brands", ctrl.brands);
router.get("/products", vquery(ShopProductFilter), ctrl.products);
router.get("/products/:slug", ctrl.product);
router.post("/cart", vbody(CartLookupPayload), ctrl.cart);
router.post(
  "/coupons/validate",
  rateLimit("coupon", 30, 60),
  vbody(ValidateCouponPayload),
  ctrl.validateCoupon,
);
router.post(
  "/orders",
  rateLimit("checkout", 10, 60),
  optionalCustomer,
  vbody(CheckoutPayload),
  ctrl.checkout,
);
router.get("/orders/track", rateLimit("track", 30, 60), vquery(TrackOrderFilter), ctrl.track);

export const PublicRoutes = router;
