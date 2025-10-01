import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { EllipsisVertical, Send } from "lucide-react";
import tippy from "tippy.js";
import "tippy.js/dist/tippy.css"; // Optional: for default styling
import Api from "@/services/ApiServices";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
// import { SocialShare } from "../social_share/SocialLink";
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

export const VideoPlayListCard: React.FC<any> = ({
  channel = {} as Video,
  handleClick,
}) => {
  const {
    id = 0,
    title,
    price,
    image,
    video_count,
    members,
    views,
    tags,
    access_type,
    creator_name,
    unique_url,
    mux_gif_url,
    members_count,
  } = channel;

  //

  const [isShareOpen, setIsShareOpen] = useState(false);
  const defaultImageSrc = "https://via.placeholder.com/100";
  const statusClasses: { [key: string]: string } = {
    free: "bg-green-100 text-green-600",
    membership: "bg-purple-100 text-purple-600",
    hidden: "bg-gray-100 text-gray-600",
    exclusive: "bg-blue-100 text-blue-600",
  };

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };
  const formattedPrivacyType = capitalizeFirstLetter(access_type || "free");

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent click event from propagating to the parent

    setIsShareOpen(true);
  };

  useEffect(() => {
    tippy(`#channel-name-${id}`, {
      content: title || "Channel Name",
      placement: "top",
      maxWidth: "none",
    });
  }, [title, id]);

  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL

  // Helper function to validate the URL
  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    // If it's not absolute, return the fallback
    return fallbackUrl;
  };

  const [imageSrc, setImageSrc] = useState(validateUrl(mux_gif_url));

  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };

  return (
    <div
      key={id}
      onClick={handleClick}
      className="flex items-center justify-between bg-white py-4 cursor-pointer max-sm:flex-col hover:bg-slate-50 "
    >
      {/* Left Section */}
      <div className="flex">
        <Image
          src={imageSrc}
          alt={`${title} logo`}
          width={90}
          height={90}
          quality={100}
          priority
          onError={handleImageError}
          className="mr-4 w-[200px] h-[114px] object-cover rounded-[8px] border-[1.2px] border-[#CFD8DC]"
        />
        <div className="flex flex-col justify-between">
          <div className="flex items-center">
            <h3
              id={`channel-name-${id}`}
              className="text-base font-semibold text-[#202020] max-sm:leading-5  text-ellipsis line-clamp-2  mr-1"
            >
              {title || "Channel Name"}
            </h3>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-xl ml-2 text-center leading-3 ${
                statusClasses[(access_type || "free").toLowerCase()]
              }`}
            >
              {formattedPrivacyType}
            </span>
          </div>
          <div className="flex space-x-1 text-sm my-1 max-sm:flex-wrap text-[#444444] font-medium">
            <p>
              {members_count || 0}
              <span className="mx-1">Members</span>
              <span className="text-[#999999]">|</span>
            </p>
            {/* <p>
              {views || 0}
              <span className="mx-1">Views</span>
            </p> */}
          </div>
          <p className="text-[#202020] font-semibold text-base mb-1">
            {access_type === "exclusive" &&
              `$${price ? price.toFixed(2) : "0.00"}`}
          </p>
        </div>
      </div>
      {/* Right Section */}
      <div className="flex flex-col items-end h-full justify-between  max-sm:items-center max-sm:w-full max-sm:justify-between    max-sm:mt-2 max-sm:flex-row-reverse ">
        <Popover>
          <PopoverTrigger asChild>
            <EllipsisVertical size={20} className="hidden" />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-36 p-0 mt-1">
            <Button
              className="w-full text-left"
              // onClick={() => }
            >
              Edit
            </Button>
            <Button
              className="w-full text-left"
              // onClick={() => }
            >
              Delete
            </Button>
          </PopoverContent>
        </Popover>

        <div className="flex flex-wrap gap-2  text-end mt-6">
          {tags
            ?.filter((tag: any) => tag.trim() !== "") // Filter out empty tags
            ?.map((tag: any, index: any) => (
              <span
                key={index}
                className="bg-[#EEEEEE] text-black font-normal px-2 py-1 rounded-xl text-xs capitalize"
              >
                {tag}
              </span>
            ))}
        </div>
      </div>
    </div>
  );
};
export default VideoPlayListCard;
