import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { purchaseApi, type Purchase, type PurchaseRequest } from "../services/api";

export const PURCHASES_QUERY_KEY = ["purchases"];

export function usePurchases() {
  const queryClient = useQueryClient();

  const query = useQuery<Purchase[]>({
    queryKey: PURCHASES_QUERY_KEY,
    queryFn: async () => {
      const cached = queryClient.getQueryData<Purchase[]>(PURCHASES_QUERY_KEY);
      return cached || [];
    },
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data: PurchaseRequest) => purchaseApi.create(data),
    onSuccess: (response) => {
      queryClient.setQueryData<Purchase[]>(PURCHASES_QUERY_KEY, (old = []) => [
        ...old,
        response.data.data,
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => purchaseApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData<Purchase[]>(PURCHASES_QUERY_KEY, (old = []) =>
        old.filter((purchase) => purchase.id !== id)
      );
    },
  });

  return {
    purchases: query.data || [],
    isLoading: query.isLoading || createMutation.isPending || deleteMutation.isPending,
    error: query.error || createMutation.error || deleteMutation.error,
    createPurchase: createMutation.mutateAsync,
    deletePurchase: deleteMutation.mutateAsync,
  };
}

