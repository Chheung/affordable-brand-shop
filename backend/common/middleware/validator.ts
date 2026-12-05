import { plainToInstance } from "class-transformer";
import { validate } from "class-validator";
import { NextFunction, Request, Response } from "express";
import { badRequest } from "response";
import { getValidationError } from "../helper/validator";

export function vbody<T>(type: new () => T) {
  return async (req: Request, _: Response, next: NextFunction) => {
    const payload = plainToInstance(type, req.body) as object;
    const errors = await validate(payload, {
      validationError: { target: false },
      whitelist: true,
    });

    if (!errors?.length) {
      req.body = { ...payload };
      return next();
    }

    throw badRequest({
      vld_errors: getValidationError(type, errors),
    });
  };
}

export function vquery<T>(type: new () => T) {
  return async (req: Request, _: Response, next: NextFunction) => {
    const payload = plainToInstance(type, req.query) as object;
    const errors = await validate(payload, {
      validationError: { target: false },
      whitelist: true,
    });

    if (!errors?.length) {
      req.query = { ...payload };
      return next();
    }

    throw badRequest({
      vld_errors: getValidationError(type, errors),
    });
  };
}
