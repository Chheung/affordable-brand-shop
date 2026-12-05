import jwt from "jsonwebtoken";
import { TOKEN_TYPE } from "../constant";

export function signAdminToken(id: number) {
  return jwt.sign({ id, type: TOKEN_TYPE.ADMIN }, process.env.JWT_SECRET!, {
    expiresIn: "30d",
  });
}

export function signCustomerToken(id: number) {
  return jwt.sign(
    { id, type: TOKEN_TYPE.CUSTOMER },
    process.env.CUSTOMER_JWT_SECRET!,
    { expiresIn: "90d" },
  );
}

export function verifyToken(token: string, secret: string, type: string) {
  try {
    const payload = jwt.verify(token, secret) as jwt.JwtPayload;
    return payload.type === type ? payload : null;
  } catch {
    return null;
  }
}

export function bearer(header?: string) {
  return header?.replace("Bearer ", "")?.trim() || "";
}
