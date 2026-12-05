import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { OrderService } from "../service/order.service";
import {
  AdminOrderFilter,
  UpdateOrderStatusPayload,
  UpdatePaymentStatusPayload,
} from "../dto/order.dto";

export class OrderController {
  private svc = new OrderService();

  async list(req: Request, res: Response) {
    const filter = plainToInstance(AdminOrderFilter, req.query);
    return res.send(ok(await this.svc.list(filter)));
  }

  async getDetail(req: Request, res: Response) {
    return res.send(ok(await this.svc.getDetail(+req.params.id)));
  }

  async updateStatus(req: Request, res: Response) {
    const payload = plainToInstance(UpdateOrderStatusPayload, req.body);
    const data = await this.svc.updateStatus(
      +req.params.id,
      payload.status as any,
      req.admin,
      payload.note,
    );
    return res.send(ok(data));
  }

  async updatePayment(req: Request, res: Response) {
    const payload = plainToInstance(UpdatePaymentStatusPayload, req.body);
    return res.send(ok(await this.svc.updatePayment(+req.params.id, payload.payment_status)));
  }
}
