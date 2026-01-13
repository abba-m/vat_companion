import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saleApi, type Sale, type SaleRequest } from "../services/api";

export const SALES_QUERY_KEY = ["sales"];

export function useSales() {
  const queryClient = useQueryClient();

  const query = useQuery<Sale[]>({
    queryKey: SALES_QUERY_KEY,
    queryFn: async () => {
      const response = await saleApi.getAll();
      return response.data.data || [];
    },
    refetchOnWindowFocus: true,
    gcTime: 60 * 1000 * 10, // 10 minutes
    staleTime: 60 * 1000 * 5, // 5 minutes
  });

  const createMutation = useMutation({
    mutationFn: (data: SaleRequest) => saleApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_QUERY_KEY });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => saleApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: SALES_QUERY_KEY });
    },
  });

  return {
    sales: query.data || [],
    isLoading:
      query.isLoading || createMutation.isPending || deleteMutation.isPending,
    error: query.error || createMutation.error || deleteMutation.error,
    createSale: createMutation.mutateAsync,
    deleteSale: deleteMutation.mutateAsync,
  };
}
