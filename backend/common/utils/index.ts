export function sleep(ms = 0) {
  return new Promise((res) => setTimeout(res, ms));
}

export function camelToSnake(str: string) {
  return str.replace(/[A-Z]/g, (x) => `_${x.toLowerCase()}`);
}

export function randomString(length = Math.floor(Math.random() * 10)) {
  let randomChars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += randomChars.charAt(
      Math.floor(Math.random() * randomChars.length),
    );
  }
  return result;
}

export function getAppEnv() {
  return process.env.APP_ENV || "local";
}

export function isLocal() {
  return getAppEnv() === "local";
}

export function isProduction() {
  return getAppEnv() === "production";
}
