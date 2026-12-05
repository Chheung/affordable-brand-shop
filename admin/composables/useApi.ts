export interface Paginated<T> {
  results: T[];
  meta: {
    items_per_page: number;
    current_page: number;
    total_pages: number;
    total_count: number;
  };
}

export class ApiError extends Error {
  status: number;
  fields: Record<string, string[]>;
  data: any;

  constructor(message: string, status: number, data: any) {
    super(message);
    this.status = status;
    this.data = data;
    this.fields = {};
    if (data && typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (Array.isArray(v) && v.every((x) => typeof x === "string")) {
          this.fields[k] = v as string[];
        }
      }
    }
  }
}

export function useApi() {
  const config = useRuntimeConfig();
  const { token, logout } = useAuth();
  const toast = useToast();

  async function api<T = any>(
    path: string,
    options: { method?: string; body?: any; query?: any; silent?: boolean } = {},
  ): Promise<T> {
    const { silent, ...rest } = options;
    try {
      const res: any = await $fetch(`${config.public.apiBase}${path}`, {
        ...(rest as any),
        headers: { Authorization: `Bearer ${token.value}` },
      });
      return res.data as T;
    } catch (e: any) {
      const status = e?.response?.status || 0;
      const body = e?.data || e?.response?._data;
      const msg = body?.message || (status ? "Something went wrong" : "Can't reach the server");
      const err = new ApiError(msg, status, body?.data);

      if (status === 401) {
        logout();
      } else if (!silent && !Object.keys(err.fields).length) {
        toast.error(msg);
      } else if (!silent) {
        toast.error("Please fix the highlighted fields.");
      }
      throw err;
    }
  }

  function upload(file: File) {
    const fd = new FormData();
    fd.append("file", file);
    return api<{ url: string }>("/admin/uploads/image", { method: "POST", body: fd });
  }

  return { api, upload };
}
