import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addCartItem,
  bulkAddCartItems,
  clearCart,
  fetchCart,
  removeCartItem,
  updateCartItem,
} from "../services/cartApi";
import { useUiStore } from "../store/useUiStore";

export function useCart() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);
  const openCart = useUiStore((s) => s.openCart);

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: fetchCart,
    staleTime: 20_000,
  });

  const setCart = (data) => {
    queryClient.setQueryData(["cart"], data);
  };

  const addMutation = useMutation({
    mutationFn: addCartItem,
    onSuccess: (data) => {
      setCart(data);
      openCart();
    },
    onError: (err) => {
      addToast(err.message || "Could not add item to bag.", "error");
    },
  });

  const bulkAddMutation = useMutation({
    mutationFn: bulkAddCartItems,
    onSuccess: (data) => {
      setCart(data);
      addToast("Outfit added to your shopping bag.", "success");
      openCart();
    },
    onError: (err) => {
      addToast(err.message || "Could not add outfit items.", "error");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ lineId, quantity }) => updateCartItem(lineId, quantity),
    onSuccess: setCart,
    onError: (err) => {
      addToast(err.message || "Could not update quantity.", "error");
    },
  });

  const removeMutation = useMutation({
    mutationFn: removeCartItem,
    onSuccess: (data) => {
      setCart(data);
      addToast("Removed from bag.", "info");
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearCart,
    onSuccess: setCart,
  });

  const cart = cartQuery.data || {
    items: [],
    item_count: 0,
    subtotal: "0.00",
    free_shipping_threshold: "250.00",
    standard_shipping_cost: "0.00",
    express_shipping_cost: "28.00",
    estimated_shipping: "0.00",
    total: "0.00",
    has_unavailable_items: false,
  };

  return {
    cart,
    isLoading: cartQuery.isLoading,
    addItem: addMutation.mutateAsync,
    isAdding: addMutation.isPending,
    bulkAdd: bulkAddMutation.mutateAsync,
    isBulkAdding: bulkAddMutation.isPending,
    updateQuantity: updateMutation.mutateAsync,
    removeItem: removeMutation.mutateAsync,
    clearBag: clearMutation.mutateAsync,
  };
}
