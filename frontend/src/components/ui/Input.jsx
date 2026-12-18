export function Input({
  label,
  id,
  error,
  className = "",
  ...props
}) {
  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={id}
          className="block text-[11px] uppercase tracking-[0.12em] text-[#5C6068] mb-1.5 font-medium"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full bg-[#FAF9F6] border ${
          error ? "border-red-700" : "border-[#18191D]/20 focus:border-[#18191D]"
        } px-3.5 py-2.5 text-sm text-[#18191D] placeholder:text-[#A9ADB4] transition-colors outline-none ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
