import { Request, Response, NextFunction } from "express";
import logger from "../utils/logger";

export function loggerMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  res.on("finish", () => {
    const path = req.originalUrl;
    const method = req.method;
    const statusCode = res.statusCode;

    if (statusCode >= 400) {
      logger.error(`Error response ${path} with status code ${statusCode}.`);
    } else {
      if (
        method.toLocaleLowerCase() === "get" ||
        method.toLocaleLowerCase() === "option"
      ) {
        return;
      }

      if (path.includes("health")) {
        return;
      }

      logger.info(
        `Success responded ${method} ${path} with status code ${statusCode}.`,
      );
    }
  });

  next();
}
