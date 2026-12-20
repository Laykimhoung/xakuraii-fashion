import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { fetchOrderById } from "../services/ordersApi";
import { Button } from "../components/ui/Button";
import { ErrorState } from "../components/ui/Feedback";

export function OrderDetailPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const justConfirmed = searchParams.get("confirmed") === "1";

  const { data: order, isLoading, isError, refetch } = useQuery({
    queryKey: ["orders", id],
    queryFn: () => fetchOrderById(id),
  });

  if (isLoading) {
    return (
      <div className="max-w-250 mx-auto px-4 py-16 text-sm text-titanium-dark">
        Loading order details...
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-250 mx-auto px-4 py-16">
        <ErrorState
          title="Order not accessible"
          description="Sign in with the account that placed this order to view its details."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="max-w-250 mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      {justConfirmed && (
        <div className="bg-obsidian text-ivory p-6 flex items-start gap-4 border border-champagne/45">
          <CheckCircle2 className="w-6 h-6 text-champagne shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl">
              Thank you. Your order is confirmed.
            </h2>
            <p className="text-xs text-titanium">
              Order #{order.id} has been recorded with status{" "}
              <strong className="text-ivory">{order.status_label}</strong>.
            </p>
          </div>
        </div>
      )}

      <div className="border-b border-obsidian/12 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-titanium-dark">
            Order #{order.id}
          </p>
          <h1 className="font-editorial text-4xl font-normal text-obsidian mt-1">
            {order.status_label}
          </h1>
          <p className="text-xs text-titanium-dark mt-1">
            Placed {new Date(order.date_added).toLocaleString()}
          </p>
        </div>

        <Link to="/account">
          <Button variant="secondary" size="sm">
            Back to Order History
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
        <div className="bg-ivory-elevated border border-obsidian/12 p-5 space-y-1">
          <p className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark mb-2">
            Shipping Address
          </p>
          <p className="font-medium text-obsidian">{order.shipping_name}</p>
          <p className="text-titanium-dark">{order.shipping_address1}</p>
          {order.shipping_address2 && (
            <p className="text-titanium-dark">{order.shipping_address2}</p>
          )}
          <p className="text-titanium-dark">
            {order.shipping_city}, {order.shipping_zip_code} (
            {order.shipping_country?.toUpperCase()})
          </p>
        </div>

        <div className="bg-ivory-elevated border border-obsidian/12 p-5 space-y-2">
          <p className="text-[10px] uppercase tracking-[0.14em] text-titanium-dark">
            Fulfillment & Payment
          </p>
          <p className="text-obsidian">
            Delivery: <strong>{order.delivery_method_label}</strong>
          </p>
          <p className="text-obsidian">
            Payment: <strong>{order.payment_method_label}</strong>
          </p>
        </div>
      </div>

      <div className="border border-obsidian/12 bg-ivory-elevated">
        <div className="px-6 py-4 border-b border-obsidian/10 text-xs uppercase tracking-[0.14em] text-titanium-dark">
          Purchased Pieces
        </div>
        <ul className="divide-y divide-obsidian/10 px-6">
          {order.items.map((item, idx) => (
            <li key={idx} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-14 h-18 object-cover bg-ivory-muted"
                  />
                )}
                <div>
                  <Link
                    to={`/product/${item.product_slug}`}
                    className="text-sm font-medium text-obsidian hover:underline"
                  >
                    {item.product_name}
                  </Link>
                  <p className="text-xs text-titanium-dark">
                    {item.color || "Standard"}{" "}
                    {item.size ? `· Size ${item.size}` : ""} · Qty{" "}
                    {item.quantity}
                  </p>
                </div>
              </div>
              <span className="text-sm font-medium">${item.line_subtotal}</span>
            </li>
          ))}
        </ul>

        <div className="px-6 py-5 border-t border-obsidian/12 space-y-2 text-sm tabular-nums">
          <div className="flex justify-between text-titanium-dark">
            <span>Subtotal</span>
            <span>${order.subtotal}</span>
          </div>
          <div className="flex justify-between text-titanium-dark">
            <span>Shipping</span>
            <span>${order.shipping_cost}</span>
          </div>
          <div className="flex justify-between font-semibold text-base text-obsidian pt-2 border-t border-obsidian/10">
            <span>Total</span>
            <span>${order.total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
