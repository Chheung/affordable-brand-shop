import express from "express";
import i18next from "i18next";
import Backend from "i18next-fs-backend";
import i18nMware from "i18next-http-middleware";

require("express-async-errors");

import dotenv from "dotenv";
import "reflect-metadata";

if (process.env.NODE_ENV === "production") {
  require("module-alias/register");
}

import path from "path";
import bodyParser from "body-parser";
import cors from "cors";

import router from "~/app/routes";
import redis from "./database/redis";
import logger from "~/common/utils/logger";
import { loggerMiddleware } from "~/common/middleware/logger";
import { appClosing, shutdown } from "~/common/utils/process";
import { db } from "~/database/postgres";
import { errorHandler } from "./common/handler/error";
import { UPLOAD_ROOT } from "~/app/service/upload.service";

const compression = require("compression");

// i18n
i18next
  .use(Backend)
  .use(i18nMware.LanguageDetector)
  .init({
    backend: {
      loadPath: path.join(process.cwd(), "locales", "{{lng}}.json"),
    },
    detection: {
      order: ["header", "querystring", "cookie"],
    },
    fallbackLng: "en-US",
    preload: ["en-US"],
  });

dotenv.config();

main();

async function main() {
  // App
  const app = express();
  const port = process.env.APP_PORT || 4000;

  // DB
  await db.initialize();
  await redis.initialize();

  // MW
  app.set("trust proxy", 1);
  app.use(compression());
  app.use(
    cors({
      origin: process.env.CORS_ORIGINS
        ? process.env.CORS_ORIGINS.split(",").map((x) => x.trim())
        : "*",
    }),
  );
  app.use(bodyParser.json({ limit: "1mb" }));
  app.use(bodyParser.urlencoded({ extended: true }));
  app.use(loggerMiddleware);
  app.use(i18nMware.handle(i18next));

  app.use("/uploads", express.static(UPLOAD_ROOT, { maxAge: "30d", immutable: true }));
  app.use(router);

  app.use((req, res) => {
    res.status(404).send({ code: 404, message: req.t("exception.not_found"), data: null });
  });

  app.use(errorHandler);

  const server = app.listen(port, () => {
    logger.info(`Affordable Brands API is running at port ${port} ⚡️`);
  });

  process.on("SIGTERM", () => {
    appClosing();
    shutdown(server);
  });

  process.on("SIGINT", () => {
    appClosing();
    shutdown(server);
  });

  process.on("uncaughtException", (err) => {
    logger.error("Uncaught Exception:", err);
  });

  process.on("unhandledRejection", (reason) => {
    logger.error("Unhandled Rejection:", reason);
  });
}
