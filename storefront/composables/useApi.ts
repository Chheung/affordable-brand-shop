export interface ApiError {
  status: number;
  message: string;
  fields: Record<string, string>;
  data: any;
}

export function toApiError(e: any): ApiError {
  const body = e?.data || e?.response?._data;
  const fields: Record<string, string> = {};
  if (body?.code === 400 && body?.data && typeof body.data === "object") {
    for (const [k, v] of Object.entries(body.data)) {
      if (Array.isArray(v) && typeof v[0] === "string") fields[k] = v[0];
    }
  }
  return {
    status: body?.code || e?.statusCode || 500,
    message: body?.message || "Something went wrong. Please try again.",
    fields,
    data: body?.data,
  };
}

export function useApi() {
  const config = useRuntimeConfig();
  const token = useCookie<string | null>("ab_token");

  async function api<T = any>(path: string, options: any = {}): Promise<T> {
    try {
      const res: any = await $fetch(path, {
        baseURL: config.public.apiBase,
        ...options,
        headers: {
          ...(options.headers || {}),
          ...(token.value ? { Authorization: `Bearer ${token.value}` } : {}),
        },
      });
      return res.data as T;
    } catch (e: any) {
      throw toApiError(e);
    }
  }

  return { api };
}
