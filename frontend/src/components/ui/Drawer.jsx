import { useEffect } from "react";
import { X } from "lucide-react";

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  widthClass = "max-w-md",
}) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={title || "Panel"}
    >
      <div
        className="fixed inset-0 bg-obsidian/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />
      <aside
        className={`relative z-10 w-full ${widthClass} bg-ivory text-obsidian h-full flex flex-col border-l border-obsidian/15 shadow-2xl`}
      >
        <div className="flex items-start justify-between px-6 py-5 border-b border-obsidian/12">
          <div>
            <h2 className="font-editorial text-2xl font-medium tracking-tight">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-titanium-dark mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-2 text-obsidian/70 hover:text-obsidian transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="border-t border-obsidian/12 px-6 py-5 bg-ivory-elevated">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}
