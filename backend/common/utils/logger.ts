import { createLogger, format, transports } from "winston";
import TransportStream from "winston-transport";
import { SelectQueryBuilder } from "typeorm";

const transportStreams: TransportStream[] = [];
transportStreams.push(new transports.Console());

const winstonLogger = createLogger({
  transports: transportStreams,
  format: format.combine(
    format.colorize(),
    format.timestamp({ format: "YYYY-MM-DD HH:mm:ss.SSS" }),
    format.errors({ stack: true }),
    format.printf(({ timestamp, level, message, stack }) => {
      return stack
        ? `[${timestamp}] ${level} - ${message}\n${stack}`
        : `[${timestamp}] ${level} - ${message}`;
    }),
  ),
});

const logger = {
  info: (...message: unknown[]) => {
    winstonLogger.info(message.join(" "));
  },
  warn: (...message: any[]) => {
    winstonLogger.warn(message.join(" "));
  },
  error: (...message: any[]) => {
    const messages: string[] = [];
    let e: Error | null = null;

    for (const msg of message) {
      if (msg instanceof Error) {
        e = msg;
      } else {
        messages.push(
          typeof msg === "object" ? JSON.stringify(msg) : String(msg),
        );
      }
    }

    if (e) {
      winstonLogger.error(`${messages.join(" ")}`, e);
    } else {
      winstonLogger.error(messages.join(" "));
    }
  },
  sql: (qb: SelectQueryBuilder<any>) => {
    let query = qb.getQuery();
    const parameters = qb.getParameters();

    Object.keys(parameters).forEach((key) => {
      const value = parameters[key];
      const regex = new RegExp(`:${key}`, "g");
      query = query.replace(regex, !isNaN(+value) ? `${value}` : `'${value}'`);
    });

    winstonLogger.info(query);
  },
};

export default logger;
