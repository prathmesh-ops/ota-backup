// components/CreatorDetails.js
import React, { useState } from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Loader from "@/components/common/Loader";
import ProfileDetailLoader from "@/components/skelton_loader/ProfileDetailLoader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ChannelList from "./channelList";
import { SocialShare } from "@/components/social_share/SocialLink";
import { Send, MoreVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { truncateText } from "@/utils/truncateText";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import DeleteConfirmationDialog from "@/components/ui/delete-confirmation-dialog";
import Api from "@/services/ApiServices";
import { toast } from "react-toastify";

const CreatorDetails = ({
  creator,
  loading,
}: {
  creator: any;
  loading: any;
}) => {
  const router = useRouter();
  const { id } = router.query;
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false);

  const handleShareClick = (e: any) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const handleDeactivateUser = async () => {
    try {
      // First check if user has channels before attempting deactivation
      const channelCount = creator?.channel_count || 0;
      const videoCount = creator?.video_count || 0;

      if (channelCount > 0) {
        // Return error response if user has channels
        return {
          success: false,
          message: `Can't deactivate user. User has ${channelCount} channel${channelCount > 1 ? 's' : ''} and ${videoCount} video${videoCount > 1 ? 's' : ''} that need to be deleted first.`,
        };
      }

      const response = await Api.deactivateUser(Number(id));
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      
      if(response.data.success){
        setTimeout(() => {
          // if (setRefreshChannel) {
          //   setRefreshChannel((prev) => !prev);
          // } else {
          //   // Fallback if setRefreshChannel is not available
          //   window.location.reload();
          // }
          router.push("/admin/accounts")
        }, 1500);
      }
      return response.data;
    } catch (error) {
      console.error("Error deactivating user:", error);
      // Return a formatted error response
      return {
        data: {
          success: false,
          message: "An unexpected error occurred while deactivating the user",
        },
        statusCode: 500,
        timestamp: new Date().toISOString(),
      };
    }
  };

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/creator/${id}`;
  const name = creator?.name || "Channel Name";
  const thumbnail_url =
    creator?.user_profile?.profile_picture || "/images/ontrack_logo.png";

  return (
    <>


      {loading ? (
        <ProfileDetailLoader />
      ) : (
        <div className="w-full h-full sm:py-4 p-0 !pt-4 bg-transparent text-white">
          <div className="flex items-start justify-between md:flex-nowrap flex-wrap-reverse gap-4 pb-5">
            <div>
              <div className="flex flex-row gap-2">
                <Avatar className="h-[114px] w-[114px] mr-3">
                  <AvatarImage src={creator?.user_profile?.profile_picture} alt={name} />
                  <AvatarFallback className="bg-[#f3f4f6] text-5xl font-semibold text-[#d4203a]">
                    {name?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col">
                  <div className="flex items-start mt-1">
                    <h3
                      id="creator-name"
                      className="text-[24px] font-bold text-white"
                    >
                      {name}
                    </h3>
                  </div>
                  <div className="flex gap-2 text-[16px] text-white mt-2 flex-wrap font-medium">
                    <p>{creator?.channel_count || 0} Channels</p>
                    <span className="text-[#999999]">|</span>
                    <p>{router.pathname.includes("/admin/channel") ?creator?.members :creator?.members_count|| 0} Members</p>
                    <span className="text-[#999999]">|</span>
                    <p>{creator?.video_count || 0} Videos</p>
                  </div>
                  <div className="mt-2">
                    {creator?.tags?.filter((tag: any) => tag.trim() !== "")
                      .length > 0 &&
                      creator?.tags
                        .filter((tag: any) => tag.trim() !== "")
                        .map((tag: any, index: any) => (
                          <span
                            key={index}
                            className="text-[#C0C0C0] bg-[#393939] font-normal px-2 py-1 rounded-xl text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end h-full flex-grow space-y-4">
              <div className="flex space-x-3 items-center">
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                  <PopoverTrigger asChild>
                    <div className="cursor-pointer">
                      <MoreVertical />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-[150px] bg-white p-2 rounded-lg shadow-md"
                    align="end"
                    sideOffset={10}
                  >
                    <div className="flex flex-col gap-2">
                      <div
                        className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md"
                        onClick={() => router.push(`/admin/creator-details/${id}/edit`)}
                      >
                        Edit Creator
                      </div>
                      <div
                        className="cursor-pointer text-sm hover:bg-red-50 p-2 rounded-md text-red-600"
                        onClick={() => setIsDeactivateDialogOpen(true)}
                      >
                        Deactivate User
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
          <div className="w-full">
            <ChannelList id={id} creator={creator} />
          </div>
        </div>
      )}
      {isShareOpen && (
        <SocialShare
          id={id}
          url={unique_url}
          title={name}
          imageUrl={thumbnail_url}
          onClose={() => setIsShareOpen(false)}
          //@ts-ignore
          type={ACCOUNT_TYPE?.CREATOR}
        />
      )}

      <DeleteConfirmationDialog
        isOpen={isDeactivateDialogOpen}
        onClose={() => {setIsDeactivateDialogOpen(false);}}
        onConfirm={handleDeactivateUser}
        title="Do you want to deactivate this user?"
        description="Are you sure you want to deactivate this user? This action can't be undone"
        confirmText="Deactivate"
        cancelText="Cancel"
        itemName={creator?.name}
        itemType="user"
      />
    </>
  );
};

export default CreatorDetails;
