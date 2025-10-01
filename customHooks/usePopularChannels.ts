import { useState, useEffect, useCallback } from "react";
import Api from "@/services/ApiServices";

// Define the interface for a single channel object
interface Channel {
  id: number;
  creator_id: number;
  name: string;
  description: string;
  membership_fee: number;
  privacy_type: string;
  allow_reviews: boolean;
  publish_reviews: boolean;
  tags: string[];
  thumbnail_url: string | null;
  views: number;
  revenue: number;
  unique_url: string;
  is_unlisted: boolean;
  created_at: string;
  updated_at: string;
  video_count: string;
  category?: string;
  rating?: number;
}

// Define the interface for the overall response from the server
interface ChannelsDataResponse {
  channels: Channel[];
  total: number;
  page: number;
  limit: number;
}

const usePopularChannels = ({
  page = 1,
  limit = 16,
  search_key = "",
  privacy_type = "",
  category_id = "",
}: {
  page?: number;
  limit?: number;
  search_key?: string;
  privacy_type?: string;
  category_id?: string;
} = {}) => {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [total, setTotal] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const fetchChannels = useCallback(
    async (append = false) => {
      if (append == false) {
        setLoading(true);
      }
      try {
        const response = await Api.getPopularChannels({
          page,
          limit,
          search_key,
          privacy_type,
          category_id,
        });
        if (response.status) {
          const data: ChannelsDataResponse = response.data;
          if (append) {
            setChannels((prevChannels) => [...prevChannels, ...data.channels]);
          } else {
            setChannels(data.channels);
          }
          setTotal(data.total);
          setHasMore(data.channels.length > 0);
        } else {
          setError(response.data.message || "Error fetching channels data");
          setHasMore(false);
        }
      } catch (error) {

        setError("Error fetching channels data");
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [page, limit, search_key, privacy_type, category_id]
  );

  useEffect(() => {
    fetchChannels();
  }, []);

  const fetchMore = () => {
    fetchChannels(true);
  };
  const refetch = () => {
    fetchChannels();
  };
  return { channels, loading, error, total, hasMore, fetchMore, refetch };
};

export default usePopularChannels;
