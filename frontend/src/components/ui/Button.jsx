export function Button({
  children,
  variant = "primary",
  size = "md",
  className = "",
  disabled = false,
  type = "button",
  ...props
}) {
  const variants = {
    primary:
      "bg-obsidian text-ivory hover:bg-obsidian-soft border border-obsidian disabled:opacity-45",
    secondary:
      "bg-transparent text-obsidian border border-obsidian/25 hover:border-obsidian hover:bg-ivory-muted/70 disabled:opacity-45",
    ghost:
      "bg-transparent text-obsidian hover:bg-ivory-muted/70 border border-transparent disabled:opacity-45",
    champagne:
      "bg-champagne text-obsidian border border-champagne hover:bg-champagne/85 disabled:opacity-45",
    ivory:
      "bg-ivory text-obsidian border border-ivory hover:bg-ivory-elevated hover:border-champagne disabled:opacity-45",
    outlineLight:
      "bg-transparent text-ivory border border-ivory/35 hover:border-champagne hover:text-champagne disabled:opacity-45",
    // Aliased to Champagne so no stray blue leaks outside the studio try-on
    ice: "bg-champagne text-obsidian border border-champagne hover:bg-champagne/85 disabled:opacity-45",
  };

  const sizes = {
    sm: "px-3.5 py-2 text-[11px] tracking-[0.1em]",
    md: "px-5 py-2.5 text-xs tracking-[0.1em]",
    lg: "px-7 py-3.5 text-xs tracking-[0.12em]",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 uppercase font-medium transition-[background-color,border-color,color,transform] duration-150 ease-out active:scale-[0.97] cursor-pointer disabled:cursor-not-allowed disabled:active:scale-100 ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
