import { plainToInstance } from "class-transformer";
import {
  getMetadataStorage,
  validate as v,
  ValidationError,
} from "class-validator";
import { ValidationMetadata } from "class-validator/types/metadata/ValidationMetadata";
import { badRequest } from "response";
import { camelToSnake } from "../utils";

export async function validate<T extends object>(
  type: new () => T,
  data: any,
): Promise<T> {
  const sanitized = plainToInstance(type, data) as T;
  const errors = await v(sanitized, {
    validationError: { target: false },
    whitelist: true,
  });

  if (!errors.length) return sanitized;

  throw badRequest({
    vld_errors: getValidationError(type, errors),
  });
}

function getTranslationKey(path: string): string {
  let normalized = path.replace(/\[(\d+)\]/g, ".$1");

  return normalized
    .split(".")
    .map((part) => (isNaN(Number(part)) ? part : "*"))
    .join(".");
}

function processNestedErrors(
  error: ValidationError,
  metadata: ValidationMetadata[],
  path: string = "",
): Record<string, string[]> {
  const result: Record<string, any[]> = {};
  const currentPath = path ? `${path}.${error.property}` : error.property;

  if (error.constraints) {
    const keys = Object.keys(error.constraints);
    const relevant = keys.includes("isNotEmpty") ? ["isNotEmpty"] : keys;
    const messages = relevant.map((key) => {
      const meta = metadata.find(
        (m) => m.name === key && m.propertyName === error.property,
      );
      const validationType = camelToSnake(key);
      const attribute = getTranslationKey(currentPath);
      return {
        locKey: validationType,
        locData: {
          attribute: attribute,
          constraints: meta?.constraints,
        },
      };
    });

    if (messages.length) {
      result[currentPath] = messages;
    }
  }

  if (error.children?.length) {
    error.children.forEach((childError) => {
      const childErrors = processNestedErrors(
        childError,
        metadata,
        currentPath,
      );
      Object.assign(result, childErrors);
    });
  }

  return result;
}

export function getValidationError<T>(
  type: new () => T,
  errors: ValidationError[],
): Record<string, string[]> {
  const storage = getMetadataStorage();
  const metadata = storage.getTargetValidationMetadatas(type, "", true, true);

  return errors.reduce((acc: Record<string, string[]>, error) => {
    const nestedErrors = processNestedErrors(error, metadata);
    return { ...acc, ...nestedErrors };
  }, {});
}
