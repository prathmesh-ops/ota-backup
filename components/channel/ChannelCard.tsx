import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Send, Trash2 } from "lucide-react";
import tippy from "tippy.js";
import "tippy.js/dist/tippy.css"; // Optional: for default styling
import { SocialShare } from "../social_share/SocialLink";
import { formatText, slugify } from "@/utils/text_utils";
import DeleteConfirmationDialog from "../ui/delete-confirmation-dialog";
import Api from "@/services/ApiServices";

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
    unique_url: string;
    thumbnail_url: string;
    members_count?:any
  };
  handleClick?: () => void;
  onChannelDeleted?: () => void;
  showDeleteButton?: boolean;
}

export const ChannelCard: React.FC<ChannelCardProps> = ({
  channel,
  handleClick,
  onChannelDeleted,
  showDeleteButton = false,
}) => {
  const {
    id,
    name,
    membership_fee,
    image,
    video_count,
    members,
    views,
    tags,
    privacy_type,
    unique_url,
    thumbnail_url,
    members_count
  } = channel;



  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const defaultImageSrc = "/images/ontrack_logo.png";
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

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent click event from propagating to the parent
    setIsShareOpen(true);
  };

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
        //   if (onChannelDeleted) {
        //   }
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
    e.preventDefault();
    setIsDeleteDialogOpen(true);
  };

  useEffect(() => {
    tippy(`#channel-name-${id}`, {
      content: name || "Channel Name",
      placement: "top",
      maxWidth: "500px",
    });
  }, [name, id]);
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;


  const unique_url_two = `${BaseUrl}/channel/${slugify(name, id)}`;
  return (
    <>
    <div
      key={id}
      onClick={handleClick}
      className="flex items-center justify-between bg-white py-4 cursor-pointer max-sm:flex-col items-stretch hover:bg-slate-50 "
    >
      {/* Left Section */}
      <div className="flex max-sm:w-full">
        <Image
          src={thumbnail_url || defaultImageSrc}
          alt={`${name} logo`}
          width={90}
          height={90}
          quality={100}
          priority
          className="mr-4 object-contain rounded-[8px] max-h-[90px] border-[1.2px] border-[#CFD8DC]"
        />
        <div className="flex flex-col">
          <div className="flex items-center flex-wrap gap-2">
            <h3
              id={`channel-name-${id}`}
              className="text-base font-semibold text--[#202020] max-sm:leading-5 truncate max-w-[300px] mr-1"
            >
              {name || "Channel Name"}
            </h3>
            <span
              className={`text-xs font-medium px-2 py-1 rounded-xl text-center leading-3 ${
                statusClasses[(privacy_type || "Public").toLowerCase()]
              }`}
            >
              {formattedPrivacyType}
            </span>
          </div>
          <div className="flex space-x-1 text-sm mt-2 max-sm:flex-wrap text-[#444444] font-medium">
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
          <p className="text-[#202020] font-semibold text-base mt-auto mb-1">
            {`$${membership_fee ? membership_fee.toFixed(2) : "0.00"}`}
          </p>
        </div>
      </div>

      {/* Middle Section */}

      {/* Right Section */}
      <div className="flex flex-col items-end h-full justify-between  max-sm:items-center max-sm:w-full max-sm:justify-between    max-sm:mt-2 max-sm:flex-row-reverse ">
        <div className="flex gap-2">
          {showDeleteButton && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleDeleteClick}
              className="flex items-center gap-2 z-10 text-red-600 border-red-600 hover:bg-red-50"
            >
              <Trash2 size={16} />
              Delete
            </Button>
          )}
          <Button
            variant="outline"
            className=" !w-[90px] !h-9 border border-[#D1D5DB] !rounded-[8px] "
            onClick={handleShareClick}
          >
            <Send size={12} className="" />
            Share
          </Button>
        </div>

        <div className="flex flex-wrap gap-2  text-end sm:mt-6">
          {tags
            ?.filter((tag) => tag.trim() !== "") // Filter out empty tags
            ?.map((tag, index) => (
              <span
                key={index}
                className="bg-[#EEEEEE] text-black font-normal px-2 py-1 rounded-xl text-xs"
              >
                {tag}
              </span>
            ))}
        </div>
      </div>

      {isShareOpen && (
        <SocialShare
          id={formatText(name)}
          url={unique_url_two}
          title={name}
          imageUrl={thumbnail_url}
          onClose={() => setIsShareOpen(false)}
          type="channel"
        />
      )}

      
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
