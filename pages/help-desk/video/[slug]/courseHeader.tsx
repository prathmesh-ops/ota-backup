import React, { useState } from "react";
import {
  Star,
  Share2,
  BarChart2,
  Send,
  ChevronDown,
  Crown,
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
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import PromoteVideoModal from "@/components/videotable/promoteVideoModal";
import PromotedVideoLimit from "@/components/common/PromotedVideoLmit";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import UploadVideoMinutesLimit from "@/components/common/UploadVideoMinutesLimit";
import { formatText } from "@/utils/text_utils";
import slugify from "@sindresorhus/slugify";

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
  id?: any;
  videoCreatorId?: string | number;
  price?: string | number;
  channelId?: any;
  onOpenChange?: any;
  handleShare?: any;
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
  id,
  videoCreatorId,
  price,
  channelId,
  onOpenChange,
  handleShare,
}) => {
  const [isModalOpenVideo, setIsModalOpenVideo] = useState<boolean>(false);
  const [isModalOpenPublish, setIsModalOpenPublish] = useState<boolean>(false);
  const [isModalOpenFeature, setIsModalOpenFeature] = useState<boolean>(false);
  const [isModalOpenPromote, setIsModalOpenPromote] = useState<boolean>(false);
  const [isModalOpenPromoteLimit, setIsModalOpenPromoteLimit] =
    useState<boolean>(false);
  const [isModalUploadMinutes, setIsModalUploadMinutes] =
    useState<boolean>(false);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const router = useRouter();

  const onClosePromote = () => {
    setIsModalOpenPromote(false);
  };
  const onClosePromoteLimit = () => {
    setIsModalOpenPromoteLimit(false);
  };
  const onConfirmUploadMinutes = async () => {
    const response = await Api.uploadMinutesPurchase();
    if (response.status) {
      localStorage.setItem("clientKey", response.data?.data.client_secret);
      router.push(`/payments/upload-minutes?channel_id=${videoDetails.channel_name}`);
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsModalUploadMinutes(!isModalUploadMinutes);
  };
  let minutes: any = Math.floor(duration / 60);
  let seconds = Math.floor(duration) % 60;
  return (
    <>
      <div className="">
        <div className="flex items-start justify-between md:flex-row flex-col-reverse gap-5 text-white">
          <div className="flex flex-col gap-2">
            <div>
              {account_type !== ACCOUNT_TYPE?.CREATOR && (
                <div>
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
                  {/* <div>{videoDetails?.description}</div> */}
                </div>
              )}
              {account_type === ACCOUNT_TYPE?.CREATOR && (
                <div className="flex flex-row items-center gap-4">
                  <h1 className="text-2xl font-bold capitalize">{title}</h1>

                  <Badge
                    variant="outline"
                    className={
                      videoDetails?.status === "published"
                        ? "!bg-[#D8F5E9] !text-[#0C5132] border-0 text-center capitalize text-[14px] rounded-full flex justify-center items-center h-fit py-1"
                        : "bg-white rounded-full text-[14px] capitalize border-0 h-fit"
                    }
                  >
                    {videoDetails?.status}
                  </Badge>
                </div>
              )}
                  <div className="flex flex-col gap-1">
                <div className="flex flex-row gap-1 text-[14px]">
                  <div className="text-[#999999]">Channel:</div>
                  <div
                    onClick={() =>
                      router.push(
                        {
                          pathname: `/help-desk`,
                          query: {
                            channel_id: videoDetails.channel_id,
                            channel_name: videoDetails.channel_name,

                            // Add other relevant details as needed
                          },
                        },
                        `/help-desk`, // This is the URL that will be shown in the browser
                        { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                      )
                    }
                    className="hover:text-blue-400 cursor-pointer"
                  >
                    Help Desk
                  </div>
                </div>
               
              </div>
              {account_type === ACCOUNT_TYPE?.CREATOR && (
                <div className="flex items-center gap-2  mt-2 text-[16px] font-medium">
                  {videoDetails?.is_promoted && (
                    <Badge className=" rounded-xl tracking-wider bg-primary-default hover:bg-primary-default font-medium text-white text-xs p-2 py-1">
                      Highlight
                    </Badge>
                  )}
                  <span>
                    {minutes
                      ? `${minutes} min ${seconds} seconds`
                      : `${seconds} seconds`}
                  </span>
                  {/* <span className="text-[#999999]">|</span>
                  <span>{views?.toLocaleString()} Views</span> */}
                  {/* <span className="text-[#999999]">|</span>
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />
                  <span>{rating?.toFixed(1)}</span>
                  <span className="text-sm">
                    ({totalRatings?.toLocaleString()})
                  </span>
                </div> */}
                </div>
              )}
              {account_type === ACCOUNT_TYPE?.CREATOR && (
                <div className=" mt-2 text-[17px] font-medium">
                  {videoDetails?.access_type === "exclusive"
                    ? `Exclusive $${videoDetails?.price}`
                    : videoDetails?.access_type === "free"
                    ? "Free"
                    : `Included in Membership`}
                </div>
              )}
            </div>
          
          </div>
          <div className="flex gap-2">
            <Button
              className="!w-[46px] 2xl:h-11 !h-[36px] rounded-lg px-6 font-inter "
              variant="outline"
              size="sm"
              onClick={handleShare}
            >
              <Send className="w-3 h-4 text-black" />
            </Button>
        
          
          </div>
        </div>
      </div>
    </>
  );
};
export default CourseHeader;
