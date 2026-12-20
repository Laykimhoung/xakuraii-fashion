export function BrandLogo({ tone = "dark", size = "md", className = "" }) {
  const isLight = tone === "light";

  const iconSize =
    size === "sm"
      ? "w-9 h-9"
      : size === "lg"
        ? "w-12 h-12"
        : "w-10 h-10 sm:w-11 sm:h-11";

  const textSize =
    size === "sm"
      ? "text-base"
      : size === "lg"
        ? "text-2xl"
        : "text-lg sm:text-[1.2rem]";

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 select-none ${className}`}>
      <img
        src={isLight ? "/logo-light.svg" : "/favicon.svg"}
        alt=""
        width={48}
        height={48}
        className={`${iconSize} shrink-0 object-contain`}
      />
      <span
        className={`flex flex-col font-editorial font-medium tracking-[0.04em] leading-[0.9] ${textSize}`}
      >
        <span className={isLight ? "text-ivory" : "text-obsidian"}>
          Xakuraii
        </span>
        <span className={isLight ? "text-champagne" : "text-champagne-deep"}>
          Fashion
        </span>
      </span>
    </span>
  );
}
