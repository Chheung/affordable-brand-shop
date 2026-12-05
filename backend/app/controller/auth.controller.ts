import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { AuthService } from "../service/auth.service";
import { AdminLoginPayload } from "../dto/auth.dto";

export class AuthController {
  private svc = new AuthService();

  async login(req: Request, res: Response) {
    const payload = plainToInstance(AdminLoginPayload, req.body);
    const token = await this.svc.adminLogin(payload);
    return res.send(ok({ access_token: token }));
  }

  async me(req: Request, res: Response) {
    return res.send(ok(req.admin));
  }
}
