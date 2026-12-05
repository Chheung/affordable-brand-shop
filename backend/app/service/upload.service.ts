import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import moment from "moment";
import sharp from "sharp";
import { badRequest } from "response";

export const UPLOAD_ROOT = path.join(process.cwd(), "uploads");

export class UploadService {
  async saveImage(file?: Express.Multer.File) {
    if (!file) throw badRequest("upload.no_file");

    const folder = moment().format("YYYYMM");
    const name = `${crypto.randomUUID()}.webp`;
    const dir = path.join(UPLOAD_ROOT, folder);
    await fs.mkdir(dir, { recursive: true });

    try {
      await sharp(file.buffer)
        .rotate()
        .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(path.join(dir, name));
    } catch {
      throw badRequest("upload.invalid_image");
    }

    return { url: `/uploads/${folder}/${name}` };
  }
}
