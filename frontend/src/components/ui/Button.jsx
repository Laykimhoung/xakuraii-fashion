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
      "bg-transparent text-obsidian border border-obsidian/25 hover:border-obsidian hover:bg-ivory-muted/60 disabled:opacity-45",
    ghost:
      "bg-transparent text-obsidian hover:bg-ivory-muted/70 border border-transparent disabled:opacity-45",
    ice:
      "bg-ice text-obsidian border border-ice hover:bg-ice/85 disabled:opacity-45",
    champagne:
      "bg-champagne text-obsidian border border-champagne hover:bg-champagne/85 disabled:opacity-45",
  };

  const sizes = {
    sm: "px-3.5 py-2 text-xs tracking-[0.08em]",
    md: "px-5 py-2.5 text-xs tracking-widest",
    lg: "px-7 py-3.5 text-xs tracking-[0.12em]",
  };

  return (
    <button
      type={type}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 uppercase font-medium transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed ${variants[variant] || variants.primary} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
