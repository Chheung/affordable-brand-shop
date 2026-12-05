import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { ShopService } from "../service/shop.service";
import { OrderService } from "../service/order.service";
import { CouponService } from "../service/coupon.service";
import { ShopProductFilter } from "../dto/product.dto";
import { CartLookupPayload, CheckoutPayload, TrackOrderFilter } from "../dto/order.dto";
import { ValidateCouponPayload } from "../dto/coupon.dto";

export class ShopController {
  private svc = new ShopService();
  private orderSvc = new OrderService();
  private couponSvc = new CouponService();

  async config(_: Request, res: Response) {
    return res.send(ok(this.svc.config()));
  }

  async home(_: Request, res: Response) {
    return res.send(ok(await this.svc.home()));
  }

  async categories(_: Request, res: Response) {
    return res.send(ok(await this.svc.categories()));
  }

  async brands(_: Request, res: Response) {
    return res.send(ok(await this.svc.brands()));
  }

  async products(req: Request, res: Response) {
    const filter = plainToInstance(ShopProductFilter, req.query);
    return res.send(ok(await this.svc.products(filter)));
  }

  async product(req: Request, res: Response) {
    return res.send(ok(await this.svc.productDetail(req.params.slug)));
  }

  async cart(req: Request, res: Response) {
    const payload = plainToInstance(CartLookupPayload, req.body);
    return res.send(ok(await this.svc.cartItems(payload.variant_ids)));
  }

  async validateCoupon(req: Request, res: Response) {
    const payload = plainToInstance(ValidateCouponPayload, req.body);
    return res.send(ok(await this.couponSvc.preview(payload.code, payload.subtotal)));
  }

  async checkout(req: Request, res: Response) {
    const payload = plainToInstance(CheckoutPayload, req.body);
    return res.send(ok(await this.orderSvc.checkout(payload, req.customer)));
  }

  async track(req: Request, res: Response) {
    const filter = plainToInstance(TrackOrderFilter, req.query);
    return res.send(ok(await this.orderSvc.track(filter)));
  }
}
