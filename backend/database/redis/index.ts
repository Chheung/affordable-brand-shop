import Redis from "ioredis";

let redis: Redis;

async function initialize() {
  redis = new Redis({
    host: process.env.REDIS_HOST,
    port: +(process.env.REDIS_PORT || 6379),
    password: process.env.REDIS_PASSWORD || undefined,
    keyPrefix: process.env.REDIS_PREFIX || "ab:",
  }).on("error", console.error);
}

async function get(key: string) {
  return redis.get(key);
}

async function set(key: string, value: string, ttl?: number) {
  if (ttl) {
    return redis.set(key, value, "EX", ttl);
  }
  return redis.set(key, value);
}

async function del(...keys: string[]) {
  if (!keys.length) return 0;
  return redis.del(...keys);
}

async function incrWithTtl(key: string, ttl: number) {
  const [[, count]] = (await redis
    .multi()
    .incr(key)
    .expire(key, ttl, "NX")
    .exec()) as [[Error | null, number]];
  return count;
}

function getRedisClient() {
  return redis;
}

export default {
  initialize,
  get,
  set,
  del,
  incrWithTtl,
  getRedisClient,
};
