import { Request, Response } from "express";
import { ok } from "response";
import { DashboardService } from "../service/dashboard.service";

export class DashboardController {
  private svc = new DashboardService();

  async overview(_: Request, res: Response) {
    return res.send(ok(await this.svc.overview()));
  }
}
