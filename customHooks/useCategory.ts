// hooks/useCategories.ts
import { useQuery } from '@tanstack/react-query';
import Api from '@/services/ApiServices';

const fetchCategories = async (): Promise<any[]> => {
  const response = await Api.getCategoriesList();
  if (response.status) {
    return response.data.categories;
  } else {
    throw new Error(response.data as string);
  }
};

export const useCategories = () => {
  return useQuery<any[], Error>({
    queryKey: ['categories'],
    queryFn: fetchCategories,
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: 1,
  });
};
