import { Request, Response } from "express";
import { ok } from "response";
import { UploadService } from "../service/upload.service";

export class UploadController {
  private svc = new UploadService();

  async image(req: Request, res: Response) {
    return res.send(ok(await this.svc.saveImage(req.file)));
  }
}
