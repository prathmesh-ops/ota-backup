import React, { useEffect, useState } from "react";
import Image from "next/image";
import timeAgo from "@/constants/utils/date";
import checkAndConvertTime from "@/constants/utils/time";
import tippy from "tippy.js";
import "tippy.js/dist/tippy.css"; // Optional: for default styling
import ConfirmationPopup from "../channel/ConfirmationPopup";
import { useGlobal } from "@/context/gloabl-context";
import { Badge } from "../ui/badge";
import { useRouter } from "next/router";
import { Eye, Pencil } from "lucide-react";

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
  video_creator_id?: string;
  privacy_type?: any;
}

interface VideoCardProps {
  video: any;
  setIsPopupOpen?: any;
  setSeiesId?: any;
  videosList?: any;
  openEdit?: any;
  setPlayListId?: any;
}

const SeriesCard: React.FC<VideoCardProps> = ({
  video,
  setIsPopupOpen,
  setSeiesId,
  videosList,
  openEdit,
  setPlayListId,
}: VideoCardProps) => {
  const { account_type } = useGlobal();
  const router = useRouter();
  const defaultThumbnailUrl = "/images/logo.png";
  const defaultProfilePictureUrl =
    "https://via.placeholder.com/100x100?text=No+Image";

  useEffect(() => {
    tippy(`#video-title-${video.id}`, {
      content: video.series_name || "Video Title",
      placement: "top",
      maxWidth: "none",
    });
  }, [video.title, video.id]);

  // const fallbackUrl = "/images/ontrack_logo.png";
  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL

  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl;
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }

    return fallbackUrl;
  };

  const [imageSrc, setImageSrc] = useState(
    validateUrl(
      video?.videoseries?.[0]?.playbackInfo?.thumbnail_url
        ? video?.videoseries?.[0]?.playbackInfo?.thumbnail_url
        : video?.videoseries?.[0]?.playbackInfo?.playback_id
        ? !video?.videoseries?.[0]?.playbackInfo.is_drm
          ? `https://image.mux.com/${video?.videoseries?.[0]?.playbackInfo.playback_id}/animated.gif`
          : `https://image.mux.com/${video?.videoseries?.[0]?.playbackInfo.playback_id}/animated.gif?token=${video?.videoseries?.[0]?.playbackInfo.gif_token}`
        : "/images/ontrack_logo.png"
    )
  );

  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  const viewPlayList = (channel: any) => {
    setIsPopupOpen && setIsPopupOpen(true);
    setSeiesId && setSeiesId(channel);
  };
  const rowChannelClick = (channel: any) => {
    // setIsPopupOpen && setIsPopupOpen(true);
    // setSeiesId && setSeiesId(channel);
    if (router.pathname.startsWith("/admin/channel")) {
      router.push(
        {
          pathname: `/admin/channel/${channel?.channels_id}/playlist/${channel?.series_id}`,
          query: {
            profile_channel_id: channel?.channels_id,
            profile_channel_name: channel?.channels_name,
            admin_channel_series_id: channel?.series_id,
            admin_channel_series_name: channel?.series_name,
          },
        },
        `/admin/channel/${channel?.channels_id}/playlist/${channel?.series_id}`,
        { shallow: true }
      );
    } else {
      router.push(
        {
          pathname: `/admin/creator-details/${channel?.creator_id}/channels/${channel?.channels_id}/playlist/${channel?.series_id}`,
          query: {
            admin_profile_id: channel?.creator_id,
            admin_profile_name: channel?.creator_name,
            admin_profile_channel_id: channel?.channels_id,
            admin_profile_channel_name: channel?.channels_name,
            admin_series_id: channel?.series_id,
            admin_series_name: channel?.series_name,
          },
        },
        `/admin/creator-details/${channel?.creator_id}/channels/${channel?.channels_id}/playlist/${channel?.series_id}`,
        { shallow: true }
      );
    }
  };
  return (
    <div className="">
      <div
        className={`rounded-[10px] text-white w-full h-full   flex flex-col !mr-0 border border-gray-300`}
      >
        <div className="relative !mr-0">
          <div className="w-full relative h-[222px] cursor-pointer z-30 bg-white white-fade-shadow rounded-lg ">
            <Image
              src={
                // video.thumbnail_url || video.mux_gif_url || defaultThumbnailUrl
                // video?.series_playback_urls?.[0] || fallbackUrl
                imageSrc
              }
              alt="Video Thumbnail"
              className="!w-full !h-full object-contain rounded-lg"
              width={260}
              height={222}
              loading="lazy"
              onError={handleImageError}
            />
          </div>
          <div className="absolute bottom-[10px] right-4 w-[60px] h-[60px] rounded-full p-1 border border-white flex justify-center items-center !mr-0 z-30">
            <div
              className="rounded-full flex justify-center !mr-0 w-[50px] h-[50px] cursor-pointer"
              //   onClick={onRowCreatorClick}
            >
              <Image
                src={
                  video.creator_profile_picture || "/images/profile-picture.png"
                }
                alt="Channel Avatar"
                className="rounded-full w-full h-full"
                width={40}
                height={45}
              />
            </div>
          </div>

          <Badge className="absolute top-2 left-2 transform rounded-xl tracking-wider bg-primary-default hover:bg-primary-default font-medium text-white text-xs p-2 py-1 z-30">
            Playlist
          </Badge>
          <div className="absolute top-2 right-2 z-30 flex flex-row gap-2">
            <div className="border p-[3px] w-[26px] rounded-lg bg-white">
              <Eye
                onClick={() => viewPlayList(video)}
                id={`video-xyz-${video.id}`}
                className="text-gray-600 hover:text-blue-700 cursor-pointer w-[18px] h-[18px]"
              />
            </div>
          </div>
          <div className="absolute bottom-1 px-4 pt-5 pb-4 flex flex-col flex-1 gap-y-2 bg-transparent text-black w-full rounded-br-[10px] rounded-bl-[10px] z-30">
            <h3
              id={`video-title-${video.id}`}
              onClick={() => rowChannelClick(video)}
              className="text-[16px] font-semibold max-w-[160px] text-[#fff] line-clamp-2 hover:text-blue-600 cursor-pointer capitalize"
            >
              {video.series_name}
            </h3>
          </div>
          <div className="absolute -top-3 rounded-lg left-0 transform translate-x-6 opacity-60 blur-[1px] bg-white !w-[80%] z-10 border border-gray-300">
            <Image
              src={imageSrc}
              alt="Video Thumbnail"
              className="!w-full !h-full object-cover rounded-lg"
              width={270}
              height={222}
              loading="lazy"
              onError={handleImageError}
            />
          </div>
          <div className="absolute -top-1.5 left-0 rounded-lg transform translate-x-3 opacity-80 blur-[0.5px] bg-white !w-[90%] z-20 border border-gray-300">
            <Image
              src={imageSrc}
              alt="Video Thumbnail"
              className="!w-full !h-full object-cover rounded-lg"
              width={270}
              height={222}
              loading="lazy"
              onError={handleImageError}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SeriesCard;
