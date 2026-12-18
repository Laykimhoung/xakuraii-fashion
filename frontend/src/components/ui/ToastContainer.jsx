import { X } from "lucide-react";
import { useUiStore } from "../../store/useUiStore";

export function ToastContainer() {
  const toasts = useUiStore((s) => s.toasts);
  const dismiss = useUiStore((s) => s.dismissToast);

  if (!toasts.length) return null;

  return (
    <div
      className="fixed bottom-5 right-5 z-60 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 text-xs tracking-wide border shadow-lg ${
            toast.tone === "error"
              ? "bg-obsidian text-ivory border-red-400"
              : toast.tone === "success"
                ? "bg-obsidian text-ivory border-ice/50"
                : "bg-obsidian text-ivory border-titanium/40"
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => dismiss(toast.id)}
            aria-label="Dismiss notification"
            className="text-titanium hover:text-ivory cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
