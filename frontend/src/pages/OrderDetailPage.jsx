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
      <div className="max-w-[1000px] mx-auto px-4 py-16 text-sm text-[#5C6068]">
        Loading order details...
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-[1000px] mx-auto px-4 py-16">
        <ErrorState
          title="Order not accessible"
          description="Sign in with the account that placed this order to view its details."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="max-w-[1000px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-8">
      {justConfirmed && (
        <div className="bg-[#18191D] text-[#F4F3EF] p-6 flex items-start gap-4 border border-[#BDEEFF]/30">
          <CheckCircle2 className="w-6 h-6 text-[#BDEEFF] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-editorial text-2xl">
              Thank you. Your order is confirmed.
            </h2>
            <p className="text-xs text-[#A9ADB4]">
              Order #{order.id} has been recorded with status{" "}
              <strong className="text-[#F4F3EF]">{order.status_label}</strong>.
            </p>
          </div>
        </div>
      )}

      <div className="border-b border-[#18191D]/12 pb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.16em] text-[#5C6068]">
            Order #{order.id}
          </p>
          <h1 className="font-editorial text-4xl font-normal text-[#18191D] mt-1">
            {order.status_label}
          </h1>
          <p className="text-xs text-[#5C6068] mt-1">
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
        <div className="bg-[#FAF9F6] border border-[#18191D]/12 p-5 space-y-1">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C6068] mb-2">
            Shipping Address
          </p>
          <p className="font-medium text-[#18191D]">{order.shipping_name}</p>
          <p className="text-[#5C6068]">{order.shipping_address1}</p>
          {order.shipping_address2 && (
            <p className="text-[#5C6068]">{order.shipping_address2}</p>
          )}
          <p className="text-[#5C6068]">
            {order.shipping_city}, {order.shipping_zip_code} (
            {order.shipping_country?.toUpperCase()})
          </p>
        </div>

        <div className="bg-[#FAF9F6] border border-[#18191D]/12 p-5 space-y-2">
          <p className="text-[10px] uppercase tracking-[0.14em] text-[#5C6068]">
            Fulfillment & Payment
          </p>
          <p className="text-[#18191D]">
            Delivery: <strong>{order.delivery_method_label}</strong>
          </p>
          <p className="text-[#18191D]">
            Payment: <strong>{order.payment_method_label}</strong>
          </p>
        </div>
      </div>

      <div className="border border-[#18191D]/12 bg-[#FAF9F6]">
        <div className="px-6 py-4 border-b border-[#18191D]/10 text-xs uppercase tracking-[0.14em] text-[#5C6068]">
          Purchased Pieces
        </div>
        <ul className="divide-y divide-[#18191D]/10 px-6">
          {order.items.map((item, idx) => (
            <li key={idx} className="py-4 flex items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="w-14 h-18 object-cover bg-[#E9E7E0]"
                  />
                )}
                <div>
                  <Link
                    to={`/product/${item.product_slug}`}
                    className="text-sm font-medium text-[#18191D] hover:underline"
                  >
                    {item.product_name}
                  </Link>
                  <p className="text-xs text-[#5C6068]">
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

        <div className="px-6 py-5 border-t border-[#18191D]/12 space-y-2 text-sm">
          <div className="flex justify-between text-[#5C6068]">
            <span>Subtotal</span>
            <span>${order.subtotal}</span>
          </div>
          <div className="flex justify-between text-[#5C6068]">
            <span>Shipping</span>
            <span>${order.shipping_cost}</span>
          </div>
          <div className="flex justify-between font-semibold text-base text-[#18191D] pt-2 border-t border-[#18191D]/10">
            <span>Total</span>
            <span>${order.total}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
