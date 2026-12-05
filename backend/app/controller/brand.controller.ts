import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { BrandService } from "../service/brand.service";
import {
  CatalogListFilter,
  CreateBrandPayload,
  UpdateBrandPayload,
} from "../dto/catalog.dto";

export class BrandController {
  private svc = new BrandService();

  async list(req: Request, res: Response) {
    const filter = plainToInstance(CatalogListFilter, req.query);
    return res.send(ok(await this.svc.list(filter)));
  }

  async getDetail(req: Request, res: Response) {
    return res.send(ok(await this.svc.getDetail(+req.params.id)));
  }

  async create(req: Request, res: Response) {
    const payload = plainToInstance(CreateBrandPayload, req.body);
    return res.send(ok(await this.svc.create(payload)));
  }

  async update(req: Request, res: Response) {
    const payload = plainToInstance(UpdateBrandPayload, req.body);
    return res.send(ok(await this.svc.update(+req.params.id, payload)));
  }

  async remove(req: Request, res: Response) {
    await this.svc.remove(+req.params.id);
    return res.send(ok());
  }
}
