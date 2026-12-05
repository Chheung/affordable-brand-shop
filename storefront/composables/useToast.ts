export interface Toast {
  id: number;
  message: string;
  type: "error" | "success" | "info";
  action?: { label: string; to: string };
}

let nextId = 0;

export function useToast() {
  const toasts = useState<Toast[]>("toasts", () => []);

  function show(message: string, type: Toast["type"] = "info", action?: Toast["action"]) {
    const id = ++nextId;
    toasts.value = [...toasts.value.slice(-2), { id, message, type, action }];
    setTimeout(() => dismiss(id), 3800);
  }

  function dismiss(id: number) {
    toasts.value = toasts.value.filter((t) => t.id !== id);
  }

  return {
    toasts,
    dismiss,
    show,
    error: (m: string) => show(m, "error"),
    success: (m: string, action?: Toast["action"]) => show(m, "success", action),
  };
}
