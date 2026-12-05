import Big from "big.js";
import dotenv from "dotenv";
import { types } from "pg";
import "reflect-metadata";
import { DataSource, DataSourceOptions } from "typeorm";
import { SnakeNamingStrategy } from "typeorm-naming-strategies";

types.setTypeParser(types.builtins.NUMERIC, (val: string) => {
  return Big(val).toNumber();
});

types.setTypeParser(types.builtins.INT8, (val: string) => +val);

dotenv.config();

export function config() {
  return {
    type: "postgres",
    host: process.env.DB_HOST,
    port: +(process.env.DB_PORT || 5432),
    username: process.env.DB_USERNAME,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    logging: false,
    namingStrategy: new SnakeNamingStrategy(),
    entities:
      process.env.NODE_ENV !== "production"
        ? ["app/entity/**/*.ts"]
        : ["dist/app/entity/**/*.js"],
  } as DataSourceOptions;
}

export const db = new DataSource(config());
