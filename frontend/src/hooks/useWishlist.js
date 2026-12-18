import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchWishlist, toggleWishlist } from "../services/wishlistApi";
import { useAuth } from "./useAuth";
import { useUiStore } from "../store/useUiStore";

export function useWishlist() {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const guestIds = useUiStore((s) => s.guestWishlistIds);
  const toggleGuest = useUiStore((s) => s.toggleGuestWishlist);
  const addToast = useUiStore((s) => s.addToast);

  const wishlistQuery = useQuery({
    queryKey: ["wishlist"],
    queryFn: fetchWishlist,
    enabled: isAuthenticated,
    staleTime: 30_000,
  });

  const toggleMutation = useMutation({
    mutationFn: toggleWishlist,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
      addToast(
        data.wishlisted ? "Saved to your wishlist." : "Removed from wishlist.",
        "info"
      );
    },
    onError: (err) => {
      addToast(err.message || "Could not update wishlist.", "error");
    },
  });

  const productIds = isAuthenticated
    ? wishlistQuery.data?.product_ids || []
    : guestIds;

  const isWishlisted = (productId) => productIds.includes(productId);

  const toggle = async (productId) => {
    if (isAuthenticated) {
      return toggleMutation.mutateAsync(productId);
    }
    const added = toggleGuest(productId);
    addToast(
      added
        ? "Saved to browser wishlist (sign in to sync)."
        : "Removed from wishlist.",
      "info"
    );
    return { wishlisted: added };
  };

  return {
    items: wishlistQuery.data?.items || [],
    productIds,
    count: productIds.length,
    isLoading: isAuthenticated && wishlistQuery.isLoading,
    isWishlisted,
    toggle,
  };
}
