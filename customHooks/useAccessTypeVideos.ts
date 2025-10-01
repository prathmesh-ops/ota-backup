import Api from "@/services/ApiServices";
import { useState, useEffect, useCallback } from "react";

// Define the interface for a single video object
interface Video {
  id: number;
  title: string;
  description: string;
  thumbnail_url: string | null;
  duration: string;
  views: number;
  price: number;
  access_type: string;
  is_featured: boolean;
  category_id: number[];
  created_at?: string;
  updated_at?: string;
  creator_name: string;
  creator_profile_picture: string | null;
  channel_id: number;
  channel_name: string;
  mux_playback_url: string;
  mux_thumbnail_url: string;
  mux_gif_url: string;
}

// Define the interface for the overall response from the server
interface VideoDataResponse {
  videos: Video[];
  total: number;
  page: number;
  limit: number;
  filter_count: number;
}

// Define the interface for the parameters
interface UseAccessTypeVideosParams {
  page?: number;
  limit?: number;
  search_key?: string;
  access_type?: string;
  is_featured?: boolean;
  channel_id?: number;
  category_id?: string;
  status?: string;
}

const useAccessTypeVideos = (params: UseAccessTypeVideosParams = {}) => {
  const {
    page = 1,
    limit = 16,
    search_key = "",
    access_type = "",
    is_featured =null,
    channel_id = "",
    category_id = "",
    status = "published",
  } = params;

  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState<number>(0);
  const [hasMore, setHasMore] = useState<boolean>(true);

  const fetchVideoData = useCallback(async (append = false) => {
    if(append==false){
      setLoading(true);
      }
    try {

      const response = await Api.getPublicVideos({
        page,
        limit,
        search_key,
        access_type,
        is_featured: is_featured ? is_featured?.toString() : null,
        channel_id: channel_id?.toString(),
        category_id,
        status,
      });
      if (response.status) {
        const data: VideoDataResponse = response.data;
        if (append) {
          setVideos((prevVideos) => [...prevVideos, ...data.videos]);
        } else {
          setVideos(data.videos);
        }
        setTotal(data.filter_count);
        setHasMore(data.videos.length > 0);
      } else {
        setError(response.data.message || "Error fetching video data");
        setHasMore(false);
      }
    } catch (error) {

      setError("Error fetching video data");
      setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [page, limit, search_key, access_type, is_featured, channel_id, category_id, status]);

  useEffect(() => {
    fetchVideoData();
  }, [access_type, channel_id, category_id, is_featured, status]);

  const fetchMore = () => {
    fetchVideoData(true);
  };
 const refetch = (newParams?: Partial<UseAccessTypeVideosParams>) => {
    setLoading(true);

    if (newParams) {
      // Create a new params object with the updated values
      const updatedParams = {
        page: newParams.page ?? page,
        limit: newParams.limit ?? limit,
        search_key: newParams.search_key ?? search_key,
        access_type: newParams.access_type ?? access_type,
        is_featured: newParams.is_featured ?? is_featured,
        channel_id: newParams.channel_id ?? channel_id,
        category_id: newParams.category_id ?? category_id,
        status: newParams.status ?? status,
      };

      // Call the API with the updated params
      Api.getPublicVideos({
        page: updatedParams.page,
        limit: updatedParams.limit,
        search_key: updatedParams.search_key,
        access_type: updatedParams.access_type,
        is_featured: updatedParams.is_featured ? updatedParams.is_featured.toString() : null,
        channel_id: updatedParams.channel_id?.toString(),
        category_id: updatedParams.category_id,
        status: updatedParams.status,
      }).then(response => {
        if (response.status) {
          const data: VideoDataResponse = response.data;
 
          setVideos(data.videos);
          setTotal(data.filter_count);
          setHasMore(data.videos.length > 0);
          setLoading(false);
        } else {
          setError(response.data.message || "Error fetching video data");
          setHasMore(false);
          setLoading(false);
        }
      }).catch(() => {
        setError("Error fetching video data");
        setHasMore(false);
        setLoading(false);
      });
    } else {
      fetchVideoData();
    }
  }

  return { videos, loading, error, total, hasMore, fetchMore, refetch };
};

export default useAccessTypeVideos;
