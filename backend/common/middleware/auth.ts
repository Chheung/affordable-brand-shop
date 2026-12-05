import { NextFunction, Request, Response } from "express";
import { forbidden, unauthorized } from "response";
import { Admin } from "~/app/entity/admin.entity";
import { db } from "~/database/postgres";
import { TOKEN_TYPE } from "../constant";
import { bearer, verifyToken } from "../helper/token";

export async function authMiddleware(
  req: Request,
  _: Response,
  next: NextFunction,
) {
  if (shouldSkip(req.originalUrl)) return next();

  const token = bearer(req.header("Authorization"));
  if (!token) throw unauthorized();

  const payload = verifyToken(
    token,
    process.env.JWT_SECRET || "",
    TOKEN_TYPE.ADMIN,
  );
  if (!payload) throw unauthorized();

  const admin = await db
    .getRepository(Admin)
    .findOne({ where: { id: payload.id } });
  if (!admin?.is_active) throw unauthorized();

  req.admin = admin;
  next();
}

export function superOnly(req: Request, _: Response, next: NextFunction) {
  if (!req.admin?.is_super) throw forbidden();
  next();
}

function shouldSkip(path: string) {
  return ["/admin/auth/login"].some((p) => path.startsWith(p));
}
