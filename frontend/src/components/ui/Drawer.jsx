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
        className="fixed inset-0 bg-obsidian/50 backdrop-blur-[2px] animate-fade-in"
        onClick={onClose}
      />
      <aside
        className={`relative z-10 w-full ${widthClass} bg-ivory text-obsidian h-full flex flex-col border-l border-obsidian/12 shadow-2xl animate-drawer-in`}
      >
        <div className="flex items-start justify-between px-6 py-5 border-b border-obsidian/10">
          <div>
            <h2 className="font-editorial text-2xl sm:text-3xl font-normal tracking-tight leading-none">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs text-titanium-dark mt-1.5 tabular-nums">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="p-2 -mr-2 text-obsidian/70 hover:text-obsidian hover:bg-ivory-muted/70 transition-[color,background-color,transform] duration-150 active:scale-[0.95] cursor-pointer"
          >
            <X className="w-5 h-5" strokeWidth={1.6} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="border-t border-obsidian/10 px-6 py-5 bg-ivory-elevated">
            {footer}
          </div>
        )}
      </aside>
    </div>
  );
}
