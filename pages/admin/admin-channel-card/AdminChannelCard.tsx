import React, { useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { useRouter } from "next/router";
import { Tooltip, TooltipProvider } from "react-tooltip";
import { useGlobal } from "@/context/gloabl-context";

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
  average_rating?: any;
}

interface ChannelCardProps {
  channel: Channel;
  isComingFromProfile?: boolean;
}

const AdminChannelCard: React.FC<ChannelCardProps> = ({
  channel ={} as Channel,
  isComingFromProfile = false,
}) => {
//   const { account_type } = useGlobal();

  const {
    id=0,
    name,
    video_count,
    views,
    membership_fee,
    tags,
    average_rating = 0,
    privacy_type,
    thumbnail_url = null, // Ensure thumbnail_url can be null
  } = channel;
  const router = useRouter();
  
  // const fallbackUrl = "/images/ontrack_logo.png";
  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL


  const tooltipId = `tags-tooltip-${id}`;
  return (
    <>
      <div
        className={`bg-transparent rounded-lg overflow-hidden w-full h-[300px] !mr-0 relative`}
      >
        <div className="relative !mr-0 overflow-hidden rounded-2xl">
          <div
            className="h-48 cursor-pointer"
            // onClick={() => rowChannelClick(privacy_type)}
          >
            <Image
              src={fallbackUrl}
              alt="Channel Thumbnail"
              className="w-full h-full object-contain"
              width={256}
              height={190}
            //   onError={handleImageError}
            />
          </div>
     
            <div className="absolute top-2 right-2 flex flex-row gap-1 items-center">
              <div className=" bg-[#D71E3A] text-[#F3F4F6] text-[11px] rounded-3xl px-2 py-1 capitalize flex flex-row gap-[2px]">
                <div>{tags && tags[0]}</div>
                {tags && tags.length - 1 >= 1 && (
                  <div
                    data-tooltip-id={tooltipId}
                    className="font-semibold text-[12px] "
                  >
                    {" "}
                    +{tags.length - 1}{" "}
                  </div>
                )}
              </div>
            </div>

          <div className="absolute bottom-1 right-1 bg-[#00000059] text-white text-xs rounded-3xl px-2 py-1">
            <div className="flex items-center gap-x-1">
              <span>
                <Star className="text-[#FFD540] fill-[#FFD540] w-[19px] h-[19px]" />
              </span>
              <span className="text-white text-[14px]">
                 0
              </span>
            </div>
          </div>
        </div>
        <div className="py-4 flex flex-col gap-y-[9px]">
          <div
            // onClick={() => rowChannelClick(privacy_type)}
            className="max-w-fit text-[18px] font-semibold text-[#202020] overflow-hidden text-ellipsis line-clamp-2 w-full cursor-pointer hover:text-blue-600"
          >
            {name}
          </div>
          {/* <p className="text-[#444444] text-[16px] font-medium">
            {video_count} Videos <span className="text-[#999999]"> | </span>{" "}
           1k Views
          </p> */}
          {/* <p className="text-[#202020] text-[18px] font-semibold">
            ${membership_fee}
          </p> */}
        </div>
      </div>
      {tags && tags.length > 1 && (
        <div className="absolute top-2 right-2 z-[10]">
          <div className="absolute">
            <Tooltip
              id={tooltipId}
              style={{
                backgroundColor: "white",
                fontSize: "11px",
                borderRadius: "10px",
                opacity: "0 important",
              }}
              place="right-start"
              className="!shadow-xl !opacity-1"
            >
              <div className="flex flex-col gap-1">
                {tags &&
                  tags.slice(1).map((tag, index) => (
                    <span
                      key={tag + index}
                      className="bg-[#D71E3A] text-[#F3F4F6] text-[11px] rounded-3xl px-2 py-1 capitalize text-center"
                    >
                      {tag}
                    </span>
                  ))}
              </div>
            </Tooltip>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminChannelCard;
