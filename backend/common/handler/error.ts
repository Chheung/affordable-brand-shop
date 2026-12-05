import { NextFunction, Request, Response } from "express";
import { isEmpty } from "lodash";
import logger from "../utils/logger";

const PG_ERRORS: Record<string, string> = {
  "23505": "exception.duplicate",
  "23503": "exception.invalid_reference",
  "23514": "exception.constraint_violation",
};

export function errorHandler(
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).send({
      code: 400,
      message: "invalid request body",
      data: null,
    });
  }

  if (err.name === "MulterError") {
    return res.status(400).send({
      code: 400,
      message: req.t(`upload.${err.code?.toLowerCase()}`),
      data: null,
    });
  }

  if (err.name === "QueryFailedError" && PG_ERRORS[err.code]) {
    return res.status(400).send({
      code: 400,
      message: req.t(PG_ERRORS[err.code]),
      data: null,
    });
  }

  const code = +err.code;
  if (code && !isNaN(code) && code >= 300 && code < 500) {
    res.status(err.code);
  } else {
    logger.error(err);
    return res.status(500).send({
      code: 500,
      message: req.t
        ? req.t("exception.internal_server_error")
        : "Internal server error",
    });
  }

  let message = req.t ? req.t(err.message) : "Internal server error";

  if (err.data?.locKey) {
    message = req.t
      ? err.data.locData
        ? req.t(err.data.locKey, err.data.locData)
        : req.t(err.data.locKey)
      : err.locKey;

    delete err.data.locKey;
    delete err.data.locData;
  }

  if (err.data?.vld_errors) {
    const data: Record<string, string[]> = {};
    for (const k of Object.keys(err.data.vld_errors)) {
      if (!data[k]) data[k] = [];

      const messages = [];
      for (const e of err.data.vld_errors[k]) {
        if (e.locKey) {
          messages.push(req.t(`validation.${e.locKey}`, e.locData || {}));
        }
      }

      data[k] = messages as string[];
    }

    return res.send({
      code,
      message,
      data,
    });
  }

  res.send({
    code,
    message: message,
    data: isEmpty(err.data) ? null : err.data,
  });
}
