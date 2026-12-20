import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  fetchMe,
  loginUser,
  logoutUser,
  registerUser,
  updateProfile,
} from "../services/authApi";
import { useUiStore } from "../store/useUiStore";

export function useAuth() {
  const queryClient = useQueryClient();
  const addToast = useUiStore((s) => s.addToast);

  const meQuery = useQuery({
    queryKey: ["auth", "me"],
    queryFn: fetchMe,
    staleTime: 60_000,
    retry: false,
  });

  const invalidateUserData = () => {
    queryClient.invalidateQueries({ queryKey: ["auth"] });
    queryClient.invalidateQueries({ queryKey: ["cart"] });
    queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    queryClient.invalidateQueries({ queryKey: ["orders"] });
    queryClient.invalidateQueries({ queryKey: ["addresses"] });
  };

  const loginMutation = useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me"], {
        authenticated: true,
        user: data.user,
      });
      if (data.cart) {
        queryClient.setQueryData(["cart"], data.cart);
      }
      invalidateUserData();
      addToast("Welcome back to Xakuraii Fashion.", "success");
    },
  });

  const registerMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => {
      queryClient.setQueryData(["auth", "me"], {
        authenticated: true,
        user: data.user,
      });
      if (data.cart) {
        queryClient.setQueryData(["cart"], data.cart);
      }
      invalidateUserData();
      addToast("Your Xakuraii Fashion account is ready.", "success");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: logoutUser,
    onSuccess: () => {
      queryClient.setQueryData(["auth", "me"], {
        authenticated: false,
        user: null,
      });
      queryClient.removeQueries({ queryKey: ["orders"] });
      queryClient.removeQueries({ queryKey: ["addresses"] });
      queryClient.removeQueries({ queryKey: ["wishlist"] });
      queryClient.invalidateQueries({ queryKey: ["cart"] });
      addToast("Signed out.", "info");
    },
  });

  const profileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "me"], {
        authenticated: true,
        user,
      });
      addToast("Profile updated.", "success");
    },
  });

  return {
    user: meQuery.data?.user || null,
    isAuthenticated: Boolean(meQuery.data?.authenticated),
    isLoading: meQuery.isLoading,
    login: loginMutation.mutateAsync,
    loginPending: loginMutation.isPending,
    register: registerMutation.mutateAsync,
    registerPending: registerMutation.isPending,
    logout: logoutMutation.mutateAsync,
    updateProfile: profileMutation.mutateAsync,
    profilePending: profileMutation.isPending,
  };
}
