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
          className="block text-[11px] uppercase tracking-[0.12em] text-titanium-dark mb-1.5 font-medium"
        >
          {label}
        </label>
      )}
      <input
        id={id}
        className={`w-full bg-ivory-elevated border ${
          error ? "border-red-700" : "border-obsidian/20 focus:border-obsidian"
        } px-3.5 py-2.5 text-sm text-obsidian placeholder:text-titanium transition-colors outline-none ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}
