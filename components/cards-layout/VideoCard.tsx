// @ts-nocheck
/* eslint-disable */
import React, { useEffect, useState } from "react";
import Image from "next/image";
import timeAgo from "@/constants/utils/date";
import checkAndConvertTime from "@/constants/utils/time";
import tippy from "tippy.js";
import "tippy.js/dist/tippy.css"; // Optional: for default styling
import ConfirmationPopup from "../channel/ConfirmationPopup";
import { useGlobal } from "@/context/gloabl-context";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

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
  is_purchased?: any;
  purchased_amount?: any;
}

interface VideoCardProps {
  video: Video;
  key?: number;
  index?: number;
  isPrice?: any;
  setShowAuthModalVideo?: any;
  onRowVideoClick: () => void;
  onRowChannelClick: () => void;
  onRowCreatorClick?: (e: React.MouseEvent) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({
  video,
  key,
  isPrice,
  setShowAuthModalVideo,
  onRowVideoClick,
  onRowChannelClick,
  onRowCreatorClick,
}) => {
  const { account_type } = useGlobal();

  const defaultThumbnailUrl = "/images/logo.png";
  const defaultProfilePictureUrl =
    "https://via.placeholder.com/100x100?text=No+Image";

  useEffect(() => {
    tippy(`#video-title-${video.id}`, {
      content: video.title || "Video Title",
      placement: "top",
      maxWidth: "none",
    });

    tippy(`#channel-name-${video.id}`, {
      content: video.channel_name || "Channel Name",
      placement: "top",
      maxWidth: "none",
    });
  }, [video.title, video.channel_name, video.id]);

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
      video?.thumbnail_url
        ? video?.thumbnail_url
        : video?.playbackInfo?.playback_id
        ? !video.playbackInfo.is_drm
          ? `https://image.mux.com/${video.playbackInfo.playback_id}/animated.gif`
          : `https://image.mux.com/${video.playbackInfo.playback_id}/animated.gif?token=${video.playbackInfo.gif_token}`
        : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"
    )
  );

  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };

  return (
    <>
      <div
        key={key}
        className={`rounded-[10px] overflow-hidden text-white w-full h-full ${
          isPrice ? "min-h-[335px]" : "min-h-[303px]"
        }   flex flex-col !mr-0 `}
      >
        <div className="relative !mr-0">
          <div className="w-full h-40 cursor-pointer" onClick={onRowVideoClick}>
            <Image
              src={
                // video.thumbnail_url || video.mux_gif_url || defaultThumbnailUrl
                imageSrc
              }
              alt="Video Thumbnail"
              className={`!w-full !h-full object-cover bg-gray-100 ${
                imageSrc === fallbackUrl ? "object-contain" : "object-cover"
              }`}
              width={200}
              height={100}
              loading="lazy"
              onError={handleImageError}
            />
            <div className="w-12 h-12 bg-white rounded-full opacity-70 absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 flex justify-center items-center cursor-pointer">
              <svg
                className="w-5 h-5 ml-1 mt-[2px]"
                width="22"
                height="16"
                viewBox="0 0 11 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M10.3226 6.2559C11.1822 6.96723 11.1822 8.28516 10.3226 8.99649L3.31284 14.7973C2.15326 15.7569 0.400226 14.9322 0.400226 13.4271L0.400226 1.82534C0.400226 0.320188 2.15326 -0.504554 3.31284 0.455046L10.3226 6.2559Z"
                  fill="#333333"
                />
              </svg>
            </div>
          </div>
          <div className="absolute -bottom-[36px] right-4 w-[60px] h-[60px] rounded-full p-1 border border-white flex justify-center items-center !mr-0">
            <div
              className="rounded-full flex justify-center !mr-0 w-[50px] h-[50px] cursor-pointer"
              onClick={onRowCreatorClick}
            >
              <Avatar className="rounded-full w-full h-full">
                        <AvatarImage src={video.creator_profile_picture as string} alt={video.creator_name} />
                        <AvatarFallback className="bg-[#f3f4f6] text-3xl font-semibold text-[#d4203a]">
                          {video.creator_name[0]}
                        </AvatarFallback>
                      </Avatar>
              {/* <Image
                src={
                  video.creator_profile_picture || "/images/profile-picture.png"
                }
                alt="Channel Avatar"
                className="rounded-full w-full h-full"
                width={40}
                height={45}
              /> */}
            </div>
          </div>
          <div className="absolute top-2 right-2 bg-black bg-opacity-30 text-white text-xs rounded-lg px-2 py-1">
            {checkAndConvertTime(video.duration)}
          </div>
        </div>
        <div className="px-4 pt-5 pb-4 flex flex-col flex-1 gap-y-2 bg-white text-black w-full rounded-br-[10px] rounded-bl-[10px] border border-[#ececec]">
          <div
            id={`channel-name-${video.id}`}
            className="text-[13px] font-normal text-[#444444] hover:text-blue-600 cursor-pointer capitalize  max-w-[80%]  line-clamp-1"
            onClick={onRowChannelClick}
          >
            {video.channel_name}
          </div>
          <h3
            id={`video-title-${video.id}`}
            onClick={onRowVideoClick}
            className="text-[16px] font-semibold max-w-[250px] text-[#202020] line-clamp-2 hover:text-blue-600 cursor-pointer capitalize"
          >
            {video.title}
          </h3>
          <p className="text-sm font-normal text-[#444444]">
            {/* <span>{video.views} views</span> &nbsp; */}
            {/* <span>{timeAgo(video?.created_at)}</span> */}
          </p>

          {isPrice && video?.price > 0 && (
            <p className="text-[#202020] text-[15px] font-semibold   bg-white">
              ${video?.is_purchased ? video?.purchased_amount : video?.price}
            </p>
          )}
        </div>
      </div>
    </>
  );
};

export default VideoCard;
