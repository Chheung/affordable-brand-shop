import { Server } from "http";
import logger from "./logger";
import { sleep } from ".";

type APP_STATE = "RUNNING" | "CLOSING";

let state: APP_STATE = "RUNNING";

export function appClosing() {
  state = "CLOSING";
}

export function isAppClosing() {
  return state === "CLOSING";
}

export async function shutdown(server: Server): Promise<void> {
  try {
    if (process.env.NODE_ENV === "local") process.exit(0);

    logger.info("Gracefully shutting app down...");
    await sleep(20 * 1000);
    await closeServer(server);

    logger.info("HTTP server closed.");
    process.exit(0);
  } catch (e) {
    console.error("Error during shutdown:", e);
    process.exit(1);
  }
}

function closeServer(server: Server): Promise<void> {
  return new Promise((resolve, reject) => {
    server.close((err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}
