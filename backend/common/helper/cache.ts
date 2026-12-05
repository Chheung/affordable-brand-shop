import redis from "~/database/redis";
import logger from "../utils/logger";
import { CACHE_KEY } from "../constant";

export async function remember<T>(
  key: string,
  ttl: number,
  fn: () => Promise<T>,
): Promise<T> {
  try {
    const cached = await redis.get(key);
    if (cached) return JSON.parse(cached) as T;
  } catch (e) {
    logger.error("cache read failed", e);
  }

  const data = await fn();
  redis.set(key, JSON.stringify(data), ttl).catch((e) => logger.error(e));
  return data;
}

export async function bustCatalogCache() {
  await redis
    .del(CACHE_KEY.HOME, CACHE_KEY.CATEGORIES, CACHE_KEY.BRANDS)
    .catch((e) => logger.error(e));
}
