import "reflect-metadata";
import dotenv from "dotenv";
dotenv.config();

import { DataSource } from "typeorm";
import { db } from "~/database/postgres";
import redis from "~/database/redis";
import logger from "~/common/utils/logger";
import { Seed } from "~/app/entity/seed";
import AdminSeeder from "./001.admin.seed";
import CatalogSeeder from "./002.catalog.seed";
import CouponSeeder from "./003.coupon.seed";
import DemoOrderSeeder from "./004.demo-order.seed";

export interface Seeder {
  name: string;
  run(db: DataSource): Promise<void>;
}

const demo = process.argv.includes("--demo");
const seeders: Seeder[] = [AdminSeeder, CatalogSeeder, CouponSeeder];
if (demo) seeders.push(DemoOrderSeeder);

async function main() {
  await db.initialize();
  await redis.initialize();

  const repo = db.getRepository(Seed);
  for (const s of seeders) {
    if (await repo.exists({ where: { name: s.name } })) {
      logger.info(`skip ${s.name} (already seeded)`);
      continue;
    }
    await s.run(db);
    await repo.save({ name: s.name });
    logger.info(`seeded ${s.name}`);
  }

  await redis.getRedisClient().quit();
  await db.destroy();
}

main().catch((e) => {
  logger.error(e);
  process.exit(1);
});
