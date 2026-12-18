import { Button } from "./Button";

export function EmptyState({ title, description, actionLabel, onAction }) {
  return (
    <div className="border border-obsidian/12 bg-ivory-elevated px-6 py-14 text-center max-w-xl mx-auto">
      <h3 className="font-editorial text-2xl text-obsidian">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-titanium-dark max-w-md mx-auto">
          {description}
        </p>
      )}
      {actionLabel && onAction && (
        <div className="mt-6">
          <Button variant="secondary" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({ title = "Unable to load", description, onRetry }) {
  return (
    <div className="border border-obsidian/20 bg-ivory-elevated px-6 py-12 text-center max-w-xl mx-auto">
      <h3 className="font-editorial text-2xl text-obsidian">{title}</h3>
      <p className="mt-2 text-sm text-titanium-dark">
        {description || "Please check your connection and try again."}
      </p>
      {onRetry && (
        <div className="mt-5">
          <Button variant="primary" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}

export function PriceDisplay({ price, compareAtPrice, discountPercent, className = "" }) {
  const formatted = Number(price || 0).toFixed(2);
  const hasDiscount =
    compareAtPrice && Number(compareAtPrice) > Number(price);

  return (
    <div className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className="font-medium text-obsidian">${formatted}</span>
      {hasDiscount && (
        <>
          <span className="text-xs text-titanium-dark line-through">
            ${Number(compareAtPrice).toFixed(2)}
          </span>
          {discountPercent > 0 && (
            <span className="text-[10px] uppercase tracking-[0.08em] px-1.5 py-0.5 bg-champagne/45 text-obsidian">
              -{discountPercent}%
            </span>
          )}
        </>
      )}
    </div>
  );
}
