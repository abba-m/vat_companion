import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { saleApi, type Sale, type SaleRequest } from "../services/api";

export const SALES_QUERY_KEY = ["sales"];

export function useSales() {
  const queryClient = useQueryClient();

  const query = useQuery<Sale[]>({
    queryKey: SALES_QUERY_KEY,
    queryFn: async () => {
      const cached = queryClient.getQueryData<Sale[]>(SALES_QUERY_KEY);
      return cached || [];
    },
    initialData: [],
  });

  const createMutation = useMutation({
    mutationFn: (data: SaleRequest) => saleApi.create(data),
    onSuccess: (response) => {
      queryClient.setQueryData<Sale[]>(SALES_QUERY_KEY, (old = []) => [
        ...old,
        response.data.data,
      ]);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => saleApi.delete(id),
    onSuccess: (_, id) => {
      queryClient.setQueryData<Sale[]>(SALES_QUERY_KEY, (old = []) =>
        old.filter((sale) => sale.id !== id)
      );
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
