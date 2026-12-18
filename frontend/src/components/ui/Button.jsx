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
      "bg-[#18191D] text-[#F4F3EF] hover:bg-[#26282E] border border-[#18191D] disabled:opacity-45",
    secondary:
      "bg-transparent text-[#18191D] border border-[#18191D]/25 hover:border-[#18191D] hover:bg-[#E9E7E0]/60 disabled:opacity-45",
    ghost:
      "bg-transparent text-[#18191D] hover:bg-[#E9E7E0]/70 border border-transparent disabled:opacity-45",
    ice:
      "bg-[#BDEEFF] text-[#18191D] border border-[#BDEEFF] hover:bg-[#a6e7ff] disabled:opacity-45",
    champagne:
      "bg-[#E0C9A6] text-[#18191D] border border-[#E0C9A6] hover:bg-[#d6bb91] disabled:opacity-45",
  };

  const sizes = {
    sm: "px-3.5 py-2 text-xs tracking-[0.08em]",
    md: "px-5 py-2.5 text-xs tracking-[0.1em]",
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
