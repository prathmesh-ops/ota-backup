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

const usePromotedVideos = (params: UseAccessTypeVideosParams = {}) => {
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

  const [promotedVideos, setPromotedVideos] = useState<Video[]>([]);
  const [prmotedLoading, setPrmotedLoading] = useState<boolean>(true);
  const [prmotedError, setPromotedError] = useState<string | null>(null);
  const [totalPromoted, setTotalPromoted] = useState<number>(0);
  const [hasMorePromoted, setHasMorePromoted] = useState<boolean>(true);

  const fetchVideoData = useCallback(async (append = false) => {
    if(append==false){
      setPrmotedLoading(true);
      }
    try {
      const response = await Api.getPublicPromotedVideos({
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
            setPromotedVideos((prevVideos) => [...prevVideos, ...data.videos]);
        } else {
            setPromotedVideos(data.videos);
        }
        setTotalPromoted(data.filter_count);
        setHasMorePromoted(data.videos.length > 0);
      } else {
        setPromotedError(response.data.message || "Error fetching video data");
        setHasMorePromoted(false);
      }
    } catch (prmotedError) {
      setPromotedError("Error fetching video data");
      setHasMorePromoted(false);
    } finally {
      setPrmotedLoading(false);
    }
  }, [page, limit, search_key, access_type, is_featured, channel_id, category_id, status]);

  useEffect(() => {
    fetchVideoData();
  }, []);

  const fetchMorePromoted = () => {
    fetchVideoData(true);
  };
 const refetchPromoted=() => {
  fetchVideoData();
 }
  return { promotedVideos, prmotedLoading, prmotedError, totalPromoted, hasMorePromoted, fetchMorePromoted,refetchPromoted };
};

export default usePromotedVideos;
