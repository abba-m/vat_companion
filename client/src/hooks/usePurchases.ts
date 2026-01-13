import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  purchaseApi,
  type Purchase,
  type PurchaseRequest,
} from "../services/api";

export const PURCHASES_QUERY_KEY = ["purchases"];

export function usePurchases() {
  const queryClient = useQueryClient();

  const query = useQuery<Purchase[]>({
    queryKey: PURCHASES_QUERY_KEY,
    queryFn: async () => {
      const response = await purchaseApi.getAll();
      return response.data.data || [];
    },
    refetchOnWindowFocus: true,
    gcTime: 60 * 1000 * 10, // 10 minutes
    staleTime: 60 * 1000 * 5, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: (data: PurchaseRequest) => purchaseApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PURCHASES_QUERY_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => purchaseApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: PURCHASES_QUERY_KEY });
    },
  });

  return {
    purchases: query.data || [],
    isLoading:
      query.isLoading || createMutation.isPending || deleteMutation.isPending,
    error: query.error || createMutation.error || deleteMutation.error,
    createPurchase: createMutation.mutateAsync,
    deletePurchase: deleteMutation.mutateAsync,
  };
}
