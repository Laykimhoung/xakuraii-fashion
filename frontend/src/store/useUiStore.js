import { create } from "zustand";

const GUEST_WISHLIST_KEY = "wearspace_guest_wishlist";

function loadGuestWishlist() {
  try {
    const raw = localStorage.getItem(GUEST_WISHLIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveGuestWishlist(ids) {
  try {
    localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage errors
  }
}

let toastSeq = 1;

export const useUiStore = create((set, get) => ({
  cartOpen: false,
  searchOpen: false,
  mobileMenuOpen: false,
  shopLookOpen: false,
  toasts: [],
  guestWishlistIds: loadGuestWishlist(),

  openCart: () => set({ cartOpen: true, searchOpen: false, mobileMenuOpen: false }),
  closeCart: () => set({ cartOpen: false }),
  openSearch: () => set({ searchOpen: true, cartOpen: false, mobileMenuOpen: false }),
  closeSearch: () => set({ searchOpen: false }),
  setMobileMenuOpen: (open) => set({ mobileMenuOpen: open }),
  setShopLookOpen: (open) => set({ shopLookOpen: open }),

  addToast: (message, tone = "info") => {
    const id = toastSeq++;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { id, message, tone }],
    }));
    setTimeout(() => {
      get().dismissToast(id);
    }, 4200);
  },

  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),

  toggleGuestWishlist: (productId) => {
    const current = get().guestWishlistIds;
    const exists = current.includes(productId);
    const next = exists
      ? current.filter((id) => id !== productId)
      : [productId, ...current];
    saveGuestWishlist(next);
    set({ guestWishlistIds: next });
    return !exists;
  },
}));
