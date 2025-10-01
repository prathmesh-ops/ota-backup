// components/CreatorDetails.js
import React from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import Loader from "@/components/common/Loader";
import ProfileDetailLoader from "@/components/skelton_loader/ProfileDetailLoader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ChannelList from "./channelList";
import { SocialShare } from "@/components/social_share/SocialLink";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { truncateText } from "@/utils/truncateText";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

const CreatorDetails = ({
  creator,
  loading,
}: {
  creator: any;
  loading: any;
}) => {
  const router = useRouter();
  const { id } = router.query;
  const [isShareOpen, setIsShareOpen] = React.useState(false);
  const handleShareClick = (e: any) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/creator/${id}`;
  
  const name = creator?.name || "Channel Name";
  const thumbnail_url =
    creator?.user_profile?.profile_picture || "";

  return (
    <>
    

      {loading ? (
        <ProfileDetailLoader />
      ) : (
        <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent text-white">
          <div className="flex items-start justify-between md:flex-nowrap flex-wrap-reverse gap-4 pb-5">
            <div>
              <div className="flex flex-row gap-2">
                <Avatar className="h-[114px] w-[114px] mr-3">
                  <AvatarImage src={thumbnail_url} alt={name} />
                  <AvatarFallback className="bg-[#f3f4f6] text-5xl font-semibold text-[#d4203a]">
                    {name[0]}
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
                    <p>{creator?.members_count || 0} Members</p>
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
                <Button
                  variant="outline"
                  className="bg-white hover:bg-none text-black w-[46px] h-[36px]"
                  onClick={handleShareClick}
                >
                  <Send className="" size={18} />
                </Button>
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
    </>
  );
};

export default CreatorDetails;
