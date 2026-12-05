export interface Toast {
  id: number;
  message: string;
  type: "error" | "success";
}

let nextId = 0;

export function useToast() {
  const toasts = useState<Toast[]>("toasts", () => []);

  function show(message: string, type: Toast["type"] = "error") {
    const id = ++nextId;
    toasts.value.push({ id, message, type });
    setTimeout(() => dismiss(id), 4000);
  }

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  return {
    toasts,
    show,
    dismiss,
    error: (m: string) => show(m, "error"),
    success: (m: string) => show(m, "success"),
  };
}
