import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Trash2 } from "lucide-react";
import tippy from "tippy.js";
import "tippy.js/dist/tippy.css"; // Optional: for default styling
import Api from "@/services/ApiServices";
import DeleteConfirmationDialog from "@/components/ui/delete-confirmation-dialog";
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
  creator_name?:any;
  members?:any;
  image?:any;
  members_count?:any;
}
interface ChannelCardProps {
  channel: {
    id: number;
    name: string;
    membership_fee: number;
    image: string;
    video_count: string;
    members: string;
    views: string;
    tags: string[];
    privacy_type: string;
    creator_name?: string;
    unique_url: string;
    thumbnail_url: string;
    members_count?:any;
  };
  handleClick?: () => void;
  onChannelDeleted?: () => void;
}

export const AdminChannelCard: React.FC<ChannelCardProps> = ({
  channel ={} as Channel,
  handleClick,
  onChannelDeleted,
}) => {
  const {
    id=0,
    name,
    membership_fee,
    video_count,
    views,
    tags,
    privacy_type,
    creator_name,
    thumbnail_url,
    members_count
  } = channel;

  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const statusClasses: { [key: string]: string } = {
    public: "bg-green-100 text-green-600",
    private: "bg-purple-100 text-purple-600",
    hidden: "bg-gray-100 text-gray-600",
    exclusive: "bg-blue-100 text-blue-600",
  };

  const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };
  const formattedPrivacyType = capitalizeFirstLetter(privacy_type || "Public");

  const handleDeleteChannel = async () => {
    try {
      // First check if channel has videos before attempting deletion
      const videoCount = Number(video_count) || 0;

      if (videoCount > 0) {
        // Return error response if channel has videos
        return {
          success: false,
          message: `Can't delete channel. Channel has ${videoCount} video${videoCount > 1 ? 's' : ''} that need${videoCount > 1 ? '' : 's'} to be deleted first.`,
        };
      }

      const response = await Api.deleteChannel(Number(id));
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      if (response.status && response.data.success) {
        // setTimeout(() => {
          // if (onChannelDeleted) {
          //   onChannelDeleted();
          // }
        // }, 1500);
      }
      return response.data;
    } catch (error) {
      console.error("Error deleting channel:", error);
      // Return a formatted error response
      return {
        success: false,
        message: "An unexpected error occurred while deleting the channel",
      };
    }
  };

  const handleDeleteClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent click event from propagating to the parent
    setIsDeleteDialogOpen(true);
  };

  useEffect(() => {
    tippy(`#channel-name-${id}`, {
      content: name || "Channel Name",
      placement: "top",
      maxWidth: "400px",
    });
  }, [name, id]);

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

    const [imageSrc, setImageSrc] = useState(validateUrl(thumbnail_url));

    const handleImageError = () => {
      setImageSrc(fallbackUrl);
    };

  return (
    <>
      <div
        key={id}
        onClick={handleClick}
        className="flex items-center justify-between bg-white py-4 cursor-pointer max-sm:flex-col hover:bg-slate-50 "
      >
      {/* Left Section */}
      <div className="flex max-sm:w-full">
        <Image
          src={imageSrc}
          alt={`${name} logo`}
          width={90}
          height={90}
          quality={100}
          priority
          className="mr-4 w-[90px] h-[90px] object-contain rounded-[8px] max-h-[90px] border-[1.2px] border-[#CFD8DC]"
          onError={handleImageError}
        />
        <div className="flex flex-col justify-between">
          <div className="flex items-center">
            <h3
              id={`channel-name-${id}`}
              className="text-base font-semibold text-[#202020] max-sm:leading-5 max-w-[500px] line-clamp-1 text-ellipsis  mr-1"
            >
              {name || "Channel Name"}
            </h3>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-xl ml-2 text-center leading-3 ${statusClasses[(privacy_type || "Public").toLowerCase()]
                }`}
            >
              {formattedPrivacyType}
            </span>
          </div>
          <div className="flex space-x-1 text-sm my-1 max-sm:flex-wrap text-[#444444] font-medium">
            <p>
              {video_count || 0}
              <span className="mx-1">Videos</span>
              <span className="text-[#999999]">|</span>
            </p>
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
            {`$${membership_fee ? membership_fee.toFixed(2) : "0.00"}`} <span className="text-[#202020] text-xs ml-2">by {creator_name}</span>
          </p>
        </div>
      </div>
      {/* Right Section */}
      <div className="flex flex-col items-end h-full justify-between  max-sm:items-center max-sm:w-full max-sm:justify-between    max-sm:mt-2 max-sm:flex-row-reverse ">
        {/* Delete Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleDeleteClick}
          className="flex items-center gap-2 text-red-600 border-red-600 hover:bg-red-50 mb-2"
        >
          <Trash2 size={16} />
          Delete Channel
        </Button>

        <div className="flex flex-wrap gap-2  text-end mt-6">
          {tags
            ?.filter((tag) => tag.trim() !== "") // Filter out empty tags
            ?.map((tag, index) => (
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

    <DeleteConfirmationDialog
      isOpen={isDeleteDialogOpen}
      onClose={() => setIsDeleteDialogOpen(false)}
      onConfirm={handleDeleteChannel}
      title="Do you want to delete this channel?"
      description="Are you sure you want to delete this channel? This action cannot be undone and will delete all videos in this channel."
      confirmText="Delete"
      cancelText="Cancel"
      itemName={name}
      itemType="channel"
    />
  </>
  );
};
export default AdminChannelCard