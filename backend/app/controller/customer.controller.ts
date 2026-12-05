import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { CustomerService } from "../service/customer.service";
import { AdminCustomerFilter } from "../dto/customer.dto";

export class CustomerController {
  private svc = new CustomerService();

  async list(req: Request, res: Response) {
    const filter = plainToInstance(AdminCustomerFilter, req.query);
    return res.send(ok(await this.svc.list(filter)));
  }

  async getDetail(req: Request, res: Response) {
    return res.send(ok(await this.svc.getDetail(+req.params.id)));
  }

  async block(req: Request, res: Response) {
    return res.send(ok(await this.svc.setActive(+req.params.id, false)));
  }

  async unblock(req: Request, res: Response) {
    return res.send(ok(await this.svc.setActive(+req.params.id, true)));
  }
}
