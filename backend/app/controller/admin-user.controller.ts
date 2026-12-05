import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { AdminUserService } from "../service/admin-user.service";
import { CreateAdminPayload, UpdateAdminPayload } from "../dto/admin.dto";

export class AdminUserController {
  private svc = new AdminUserService();

  async list(_: Request, res: Response) {
    return res.send(ok(await this.svc.list()));
  }

  async create(req: Request, res: Response) {
    const payload = plainToInstance(CreateAdminPayload, req.body);
    return res.send(ok(await this.svc.create(payload)));
  }

  async update(req: Request, res: Response) {
    const payload = plainToInstance(UpdateAdminPayload, req.body);
    return res.send(ok(await this.svc.update(+req.params.id, payload, req.admin)));
  }

  async remove(req: Request, res: Response) {
    await this.svc.remove(+req.params.id, req.admin);
    return res.send(ok());
  }
}
