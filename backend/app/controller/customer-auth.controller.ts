import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { AuthService } from "../service/auth.service";
import { OrderService } from "../service/order.service";
import {
  ChangePasswordPayload,
  CustomerLoginPayload,
  CustomerRegisterPayload,
  UpdateProfilePayload,
} from "../dto/auth.dto";
import { BasePaginationFilter } from "../dto/pagination.dto";

export class CustomerAuthController {
  private svc = new AuthService();
  private orderSvc = new OrderService();

  async register(req: Request, res: Response) {
    const payload = plainToInstance(CustomerRegisterPayload, req.body);
    return res.send(ok(await this.svc.register(payload)));
  }

  async login(req: Request, res: Response) {
    const payload = plainToInstance(CustomerLoginPayload, req.body);
    return res.send(ok(await this.svc.customerLogin(payload)));
  }

  async me(req: Request, res: Response) {
    return res.send(ok(req.customer));
  }

  async updateProfile(req: Request, res: Response) {
    const payload = plainToInstance(UpdateProfilePayload, req.body);
    return res.send(ok(await this.svc.updateProfile(req.customer!.id, payload)));
  }

  async changePassword(req: Request, res: Response) {
    const payload = plainToInstance(ChangePasswordPayload, req.body);
    await this.svc.changePassword(req.customer!.id, payload);
    return res.send(ok());
  }

  async orders(req: Request, res: Response) {
    const filter = plainToInstance(BasePaginationFilter, req.query);
    return res.send(ok(await this.orderSvc.customerOrders(req.customer!.id, filter)));
  }

  async order(req: Request, res: Response) {
    return res.send(ok(await this.orderSvc.customerOrder(req.customer!.id, req.params.code)));
  }
}
