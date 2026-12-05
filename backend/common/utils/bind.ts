export function bindCtx<T>(target: T): T {
  return new Proxy(target as object, {
    get(obj, prop) {
      const value = (obj as any)[prop as any];
      if (typeof value === "function") {
        return value.bind(obj);
      }
      return value;
    },
  }) as T;
}
