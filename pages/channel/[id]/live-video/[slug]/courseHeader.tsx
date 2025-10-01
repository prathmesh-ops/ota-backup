import React, { useState } from "react";
import {
  Star,
  Share2,
  BarChart2,
  Send,
  ChevronDown,
  Crown,
  Dot,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import PublishModal from "@/components/videotable/publishModal";
import FeatureModal from "@/components/videotable/featureModal";
import Modal from "@/components/model/Model";
import VideoUploadPopup from "@/components/channel/videoUpload";
import { MembershipModal } from "@/components/channel/BuyMembership";
import { VideoPurchaseModal } from "@/components/channel/BuyVideo";
import PromoteVideoModal from "@/components/videotable/promoteVideoModal";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { useRouter } from "next/router";
import { formatText, slugify } from "@/utils/text_utils";

interface CourseHeaderProps {
  title: string;
  duration: any;
  views: number;
  rating: number;
  totalRatings: number;
  videoDetails: any;
  handleOpenModal: any;
  handleCloseModal: any;
  account_type: any;
  onOpenChange?: any;
  handleShare?: any;
  stopStreaming?:any;
  isStreaming?:any;
}

const CourseHeader: React.FC<CourseHeaderProps> = ({
  title,
  duration,
  views,
  rating,
  totalRatings,
  videoDetails,
  handleOpenModal,
  handleCloseModal,
  account_type,
  onOpenChange,
  handleShare: handleShareSocial,
  stopStreaming,
  isStreaming
}) => {
  const [isModalOpenVideo, setIsModalOpenVideo] = useState<boolean>(false);
  const [isModalOpenPublish, setIsModalOpenPublish] = useState<boolean>(false);
  const [isModalOpenFeature, setIsModalOpenFeature] = useState<boolean>(false);
  const [isModalOpenPromote, setIsModalOpenPromote] = useState<boolean>(false);
  const router=useRouter();
  const {id}=router.query;
  const onClosePromote = () => {
    setIsModalOpenPromote(false);
  };
  const handleEndVideo=async()=>{
    await stopStreaming()
    router.push(
      {
        pathname: `/channel/${id}`,
        query: {
          channel_id: videoDetails.channel_id,
          channel_name: videoDetails.channel_name,

          // Add other relevant details as needed
        },
      },
      `/channel/${id}` ,// This is the URL that will be shown in the browser
      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
    )
  }
  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
  };
  let minutes: any = Math.floor(duration / 60);
  let seconds = Math.floor(duration) % 60;
  return (
    <>
      <div className="">
        <div className="flex items-start justify-between text-white">
          <div className="flex flex-col gap-2">
            <div>
              {account_type !== ACCOUNT_TYPE?.CREATOR && (
                <div className="flex flex-row items-center gap-4">
                  <div className="text-2xl font-bold capitalize">{title}</div>
                  <div
                    className={` text-[12px] font-medium rounded-full text-center ${
                      videoDetails?.access_type === "free"
                        ? "!bg-[#FFFF00] p-1 text-black w-[78px]"
                        : videoDetails?.access_type === "membership"
                        ? "bg-[#8800FF] p-1 text-white w-[154px]"
                        : "bg-[#F3B518] p-1 text-black flex flex-row items-center gap-[2px] px-1.5"
                    } `}
                  >
                    {videoDetails?.access_type === "exclusive" && (
                      <div>
                        <Crown className="w-[14px] h-[11px] text-black" />
                      </div>
                    )}
                    {videoDetails?.access_type === "exclusive"
                      ? `Exclusive Video`
                      : videoDetails?.access_type === "free"
                      ? "Free Video"
                      : `Included in Membership`}
                  </div>
                </div>
              )}
              {account_type === ACCOUNT_TYPE?.CREATOR && (
                <div className="flex flex-row items-center gap-4">
                  <h1 className="text-2xl font-bold capitalize">{title}</h1>

                  <Badge
                    variant="outline"
                    className={
                       " !text-[#D71E3A] bg-[#FFD5DB] border-0 text-center capitalize text-[14px] rounded-full flex justify-center items-center h-fit py-1"
                    }
                  >
                    Live
                  </Badge>
                </div>
              )}
              {account_type === ACCOUNT_TYPE?.CREATOR && (
                <div className=" mt-2 text-[17px] font-medium">
                  {videoDetails?.access_type === "exclusive"
                    ? `Exclusive Video $${videoDetails?.price}`
                    : videoDetails?.access_type === "free"
                    ? "Free Video"
                    : `Included in Membership Video`}
                </div>
              )}
            </div>
            {account_type !== ACCOUNT_TYPE?.CREATOR && (
              <div className="flex flex-col gap-1">
                <div className="flex flex-row gap-1 text-[14px]">
                  <div className="text-[#999999]">Channel:</div>
                  <div
                    onClick={() =>
                      router.push(
                        {
                          pathname: `/channel/${slugify(videoDetails.channel_name,videoDetails.channel_id)}`,
                          query: {
                            channel_id: videoDetails.channel_id,
                            channel_name: videoDetails.channel_name,

                            // Add other relevant details as needed
                          },
                        },
                        `/channel/${slugify(videoDetails.channel_name,videoDetails.channel_id)}` ,// This is the URL that will be shown in the browser
                        { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                      )
                    }
                    className="hover:text-blue-400 cursor-pointer"
                  >
                    {videoDetails?.channel_name}
                  </div>
                </div>
                <div className="flex flex-row gap-1 text-[14px] capitalize">
                  <div className="text-[#999999]">Creator:</div>
                  <div onClick={() =>
                      router.push(
                        {
                          pathname: `/creator/${slugify(videoDetails.creator_name,videoDetails.video_creator_id)}`,
                          query: {
                            channel_id: videoDetails?.video_creator_id,
                            channel_name: videoDetails?.channel_name,

                            // Add other relevant details as needed
                          },
                        },
                        `/creator/${slugify(videoDetails.creator_name,videoDetails.video_creator_id)}` ,// This is the URL that will be shown in the browser
                        { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                      )
                    } className="hover:text-blue-400 cursor-pointer">
                    {videoDetails?.creator_name}
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              className="!w-[46px] 2xl:h-11 !h-[36px] rounded-lg px-6 font-inter"
              variant="outline"
              size="sm"
              onClick={handleShareSocial}
            >
              <Send className="w-3 h-4 text-black" />
            </Button>
            {account_type !== ACCOUNT_TYPE?.CREATOR &&
              videoDetails?.access_type === "exclusive" &&
              !videoDetails?.is_purchased && (
                <Button
                  type="button"
                  className="!h-[36px]"
                  onClick={onOpenChange}
                >
                  Buy Now
                </Button>
              )}
            {account_type === ACCOUNT_TYPE?.CREATOR && isStreaming && (
              <Button onClick={handleEndVideo}>End Video</Button>
            )}
          </div>
        </div>
      </div>
     
      <PublishModal
        isPublished={videoDetails?.status === "published"}
        videoDetails={videoDetails}
        isOpen={isModalOpenPublish}
        onClose={() => setIsModalOpenPublish(false)}
      />
      <FeatureModal
        isFeatured={videoDetails?.is_featured}
        videoDetails={videoDetails}
        isOpen={isModalOpenFeature}
        onClose={() => setIsModalOpenFeature(false)}
      />
      <PromoteVideoModal
        videoDetails={videoDetails}
        isOpen={isModalOpenPromote}
        onClose={onClosePromote}
      />
      {/* <VideoPurchaseModal
        openBuyMembership={isDialogOpenMembership}
        onOpenChange={() => {
          setIsDialogOpenMembership(!isDialogOpenMembership);
          
        }}
      /> */}
    </>
  );
};
export default CourseHeader;
