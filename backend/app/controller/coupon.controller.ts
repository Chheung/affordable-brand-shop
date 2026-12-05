import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { CouponService } from "../service/coupon.service";
import { CreateCouponPayload, UpdateCouponPayload } from "../dto/coupon.dto";

export class CouponController {
  private svc = new CouponService();

  async list(_: Request, res: Response) {
    return res.send(ok(await this.svc.list()));
  }

  async create(req: Request, res: Response) {
    const payload = plainToInstance(CreateCouponPayload, req.body);
    return res.send(ok(await this.svc.create(payload)));
  }

  async update(req: Request, res: Response) {
    const payload = plainToInstance(UpdateCouponPayload, req.body);
    return res.send(ok(await this.svc.update(+req.params.id, payload)));
  }

  async remove(req: Request, res: Response) {
    await this.svc.remove(+req.params.id);
    return res.send(ok());
  }
}
