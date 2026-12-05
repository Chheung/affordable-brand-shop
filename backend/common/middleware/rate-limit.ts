import { NextFunction, Request, Response } from "express";
import redis from "~/database/redis";
import logger from "../utils/logger";

export function rateLimit(name: string, limit: number, windowSec: number) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const key = `rl:${name}:${req.ip}`;
    let count = 0;
    try {
      count = await redis.incrWithTtl(key, windowSec);
    } catch (e) {
      logger.error("rate limit failed", e);
      return next();
    }

    if (count > limit) {
      return res.status(429).send({
        code: 429,
        message: req.t("exception.too_many_requests"),
        data: null,
      });
    }
    next();
  };
}
