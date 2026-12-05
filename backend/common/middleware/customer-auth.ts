import { NextFunction, Request, Response } from "express";
import { unauthorized } from "response";
import { Customer } from "~/app/entity/customer.entity";
import { db } from "~/database/postgres";
import { TOKEN_TYPE } from "../constant";
import { bearer, verifyToken } from "../helper/token";

async function resolveCustomer(req: Request) {
  const token = bearer(req.header("Authorization"));
  if (!token) return null;

  const payload = verifyToken(
    token,
    process.env.CUSTOMER_JWT_SECRET || "",
    TOKEN_TYPE.CUSTOMER,
  );
  if (!payload) return null;

  const customer = await db
    .getRepository(Customer)
    .findOne({ where: { id: payload.id } });
  return customer?.is_active ? customer : null;
}

export async function customerAuthMiddleware(
  req: Request,
  _: Response,
  next: NextFunction,
) {
  if (shouldSkip(req.originalUrl)) return next();

  const customer = await resolveCustomer(req);
  if (!customer) throw unauthorized();

  req.customer = customer;
  next();
}

export async function optionalCustomer(
  req: Request,
  _: Response,
  next: NextFunction,
) {
  req.customer = (await resolveCustomer(req)) || undefined;
  next();
}

function shouldSkip(path: string) {
  return ["/customer/auth/login", "/customer/auth/register"].some((p) =>
    path.startsWith(p),
  );
}
