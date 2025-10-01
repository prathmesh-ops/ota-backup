import { toast } from "react-toastify";
import Api from "@/services/ApiServices";
import { useState, useEffect, useCallback } from "react";
import { any } from "zod";

// Define the types for the parameters
interface UseCreatorListParams {
  initialPage?: number;
  initialLimit?: number;
  initialSearch?: string;
  initialCategoryId?: string;
  is_video_uploaded?:any;
}

// Define the types for the return value
interface UseCreatorListReturn {
  creators: any[];
  loading: boolean;
  error: string | null;
  page: number;
  limit: number;
  search: string;
  categoryId: string;
  is_video_uploaded?:boolean;
  updateSearch: (newSearch: string, newCategoryId?: string) => void;
  setLimit: (limit: number) => void;
  setCategoryId: (categoryId: string) => void;
  total: number;
  fetchMore: () => Promise<void>;
  hasMore: boolean;
  refetch: any;
}

// Define the types for the API response
interface ApiResponse {
  status: boolean;
  data: {
    data: any[];
    page: number;
    limit: number;
    total: number;
  };
}

const useCreatorList = ({
  initialPage = 1,
  initialLimit = 16,
  initialSearch = "",
  initialCategoryId = "",
  is_video_uploaded=true
}: UseCreatorListParams = {}): UseCreatorListReturn => {
  const [creators, setCreators] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState<number>(initialPage);
  const [limit, setLimit] = useState<number>(initialLimit);
  const [search, setSearch] = useState<string>(initialSearch);
  const [categoryId, setCategoryId] = useState<string>(initialCategoryId);
  const [total, setTotal] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const fetchCreators = useCallback(
    async (append = false): Promise<void> => {
      if (append == false) {
        setLoading(true);
      }
      setError(null);
      try {
        const response: ApiResponse = await Api.getCreatorList({
          page:initialPage,
          limit,
          search_key: initialSearch,
          category_id: initialCategoryId,
          is_video_uploaded:is_video_uploaded?is_video_uploaded:null,
        });
        if (response.status) {
          if (append) {
            setCreators((prevCreators) => [
              ...prevCreators,
              ...response.data.data,
            ]);
          } else {
            setCreators(response.data.data);
          }
          setTotal(response.data.total);
          setHasMore(response.data.data.length > 0);
        } else {
          setError("Failed to fetch creators");
          setHasMore(false);
        }
      } catch (err) {
        setError((err as Error).message);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [page, limit, search, initialCategoryId, initialSearch,initialPage,is_video_uploaded]
  );

  useEffect(() => {
    fetchCreators();
  }, []);

  const updateSearch = (
    newSearch: string,
    newCategoryId: string = ""
  ): void => {
    setSearch(newSearch);
    setCategoryId(newCategoryId);
    setPage(1); // Reset to the first page when searching
  };

  const fetchMore = (): Promise<void> => {
    return fetchCreators(true);
  };
  const refetch = () => {
    fetchCreators();
  };

  return {
    creators,
    loading,
    error,
    page,
    limit,
    search,
    categoryId,
    is_video_uploaded,
    updateSearch,
    setLimit,
    setCategoryId,
    total,
    fetchMore,
    hasMore,
    refetch,
  };
};

export default useCreatorList;
