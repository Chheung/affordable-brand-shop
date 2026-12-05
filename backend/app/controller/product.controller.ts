import { Request, Response } from "express";
import { plainToInstance } from "class-transformer";
import { ok } from "response";
import { ProductService } from "../service/product.service";
import {
  AdminProductFilter,
  CreateProductPayload,
  UpdateProductPayload,
} from "../dto/product.dto";

export class ProductController {
  private svc = new ProductService();

  async list(req: Request, res: Response) {
    const filter = plainToInstance(AdminProductFilter, req.query);
    return res.send(ok(await this.svc.list(filter)));
  }

  async getDetail(req: Request, res: Response) {
    return res.send(ok(await this.svc.getDetail(+req.params.id)));
  }

  async create(req: Request, res: Response) {
    const payload = plainToInstance(CreateProductPayload, req.body);
    return res.send(ok(await this.svc.create(payload)));
  }

  async update(req: Request, res: Response) {
    const payload = plainToInstance(UpdateProductPayload, req.body);
    return res.send(ok(await this.svc.update(+req.params.id, payload)));
  }

  async remove(req: Request, res: Response) {
    await this.svc.remove(+req.params.id);
    return res.send(ok());
  }
}
