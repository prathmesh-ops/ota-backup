import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
  Send,
  Video,
  EllipsisVertical,
  SquareCheck,
  Star,
  Check,
  Facebook,
  Twitter,
  Mail,
  MessageCircleMore,
  Copy,
  Trash2,
} from "lucide-react";
import { useCallback, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/router";
import { withPrivate } from "@/utils/routeProtect";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import CreateChannelPopUp from "@/components/model/CreateChannelPopUp";
import Api from "@/services/ApiServices";
import VideoUploadPopup from "@/components/channel/videoUpload";
import { useGlobal } from "@/context/gloabl-context";
import VideoList from "../video/list";
import tippy from "tippy.js";
import DeleteChannelDialog from "@/components/channel/HidePopup";
import LiveVideoPopup from "@/components/channel/LiveVideoPopup";
import WatcherVideoList from "@/components/watcher/channelDetails";
import { MembershipModal } from "@/components/channel/BuyMembership";
import ChannelDetailLoader from "@/components/skelton_loader/ChannelDetailLoader";
import Head from "next/head";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Helmet } from "react-helmet";
import ShareModal from "./shareModal";
import { SocialShare } from "@/components/social_share/SocialLink";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import UploadVideoMinutesLimit from "@/components/common/UploadVideoMinutesLimit";
import { formatText, slugify, extractIdFromSlug } from "@/utils/text_utils";
import UpgradePlanModal from "@/components/common/UpgradeplanModal";
import DeleteConfirmationDialog from "@/components/ui/delete-confirmation-dialog";

interface ChannelDetailProps {
  handleOpenModal: (content: ReactNode) => void;
  handleCloseModal: () => void;
  channel: any;
}

const ChannleDetailPage = ({
  handleOpenModal,
  handleCloseModal,
  channel,
}: ChannelDetailProps) => {
  const router = useRouter();
  const { id } = router.query;
  const {
    channelDetail,
    refreshChannel,
    setChannelDetail,
    setRefreshChannel,
    account_type,
  } = useGlobal();
  const [videosList, setVideosList] = useState<any>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isModalOpenVideo, setIsModalOpenVideo] = useState<boolean>(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<string>("All Statuses");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [membershipError, setMembershipError] = useState("");
  const [isMembershipLoading, setIsMembershipLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState("");
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [type, setType] = useState("");
  const [callbackUrl, setCallbackUrl] = useState(null);
  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL
  const [isModalUploadMinutes, setIsModalUploadMinutes] =
    useState<boolean>(false);
  const [showLimitChannel, setSHowLImitChannel] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  // Helper function to validate the URL
  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    } else {
      return fallbackUrl;
    }
    // If it's not absolute, return the fallback
  };
  const [imageSrc, setImageSrc] = useState("");

  useEffect(() => {
    setChannelDetail(channel);
  }, [channel]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      tippy(`#channel-name-id`, {
        content: channelDetail?.name || "Channel Name",
        placement: "top",
        maxWidth: "400px",
      });
    }
    setImageSrc(validateUrl(channelDetail?.thumbnail_url));
  }, [channelDetail]);

  useEffect(() => {
    if (
      (account_type === undefined || account_type === "") &&
      channel?.privacy_type === "private"
    ) {
      setShowAuthModal(true);
    } else {
      setShowAuthModal(false);
    }
  }, [channelDetail, account_type]);
  useEffect(() => {
    if (
      id &&
      (account_type === ACCOUNT_TYPE?.CREATOR ||
        account_type === ACCOUNT_TYPE?.WATCHER)
    ) {
      setLoading(true);
      fetchChannelDataCreator();
    } else {
      setLoading(true);
      fetchChannelData();
    }
  }, [id, refreshChannel, account_type]);
  const handleConfirmDelete = () => {
    setIsDialogOpen(false);
  };

  const fetchChannelDataCreator = async () => {
    try {
      const response = await Api.getChannelDetailsByIdForCreator(channel.id);
      if (response.status == true) {
        setChannelDetail(response.data);
        setLoading(false);
      }
    } catch (error) {}
  };
  const fetchChannelData = async () => {
    try {
      const response = await Api.getChannelDetailsById(channel.id);
      if (response.status == true) {
        setChannelDetail(response.data);
        setLoading(false);
      }
    } catch (error) {}
  };

  const handleUpdateChannel = () => {
    handleOpenModal(
      <CreateChannelPopUp
        closeIcon={handleCloseModal}
        updateState={true}
        channelData={channelDetail}
        channelId={id}
      />
    );
    setIsPopoverOpen(false); // Close the Popover
  };

  const handleDeleteChannel = async () => {
    try {
      // First check if channel has videos before attempting deletion
      const videoCount = channelDetail?.video_count || 0;

      if (videoCount > 0) {
        // Return error response if channel has videos
        return {
          success: false,
          message: `Can't delete channel. Channel has ${videoCount} video${videoCount > 1 ? 's' : ''} that need${videoCount > 1 ? '' : 's'} to be deleted first.`,
        };
      }

      const response = await Api.deleteChannel(Number(channelDetail?.id));
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      if (response.status && response.data.success) {
        // setTimeout(() => {
        //   // Navigate back to channels list after successful deletion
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

  const handleDeleteClick = (e:any) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDeleteDialogOpen(true);
    setIsPopoverOpen(false); // Close the Popover
  };

  const handleLiveVideo = () => {
    if (
      userData?.package?.features.filter(
        (item: any) => item.feature_key === "live_streaming"
      )?.[0]?.feature_value === "false" &&
      userData?.plan_name === "Protostar Creator Plan"
    ) {
      setSHowLImitChannel(true);
    } else {
      handleOpenModal(
        <LiveVideoPopup
          setIsModalUploadMinutes={setIsModalUploadMinutes}
          closeIcon={handleCloseModal}
          channelId={id}
          channel={channel}
        />
      );
    }
  };

  const handleOpenVideoUploadModal = () => {
    handleOpenModal(
      <VideoUploadPopup
        channel={channel}
        setIsModalUploadMinutes={setIsModalUploadMinutes}
        handleCloseModalVideo={handleCloseModal}
      />
    );
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent click event from propagating to the parent
    setIsShareModalOpen(true);
    // alert("Share popup opened!"); // Replace with your popup logic
  };
  const onConfirmUploadMinutes = async () => {
    const response = await Api.uploadMinutesPurchase();
    if (response.status) {
      localStorage.setItem("clientKey", response.data?.data.client_secret);
      router.push(
        `/payments/upload-minutes?channel_id=${slugify(
          channelDetail.name,
          channelDetail?.id
        )}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsModalUploadMinutes(!isModalUploadMinutes);
  };
  const onConfirm = async () => {
    const response = await Api.channelSubscription(channelDetail.id);
    if (response.status) {
      setClientSecret(response.data.client_secret);
      localStorage.setItem("clientKey", response.data.client_secret);
      router.push(
        `/payments/channel/${channelDetail.name}=${
          channelDetail.membership_fee
        }/${channelDetail.id}?channel_id=${slugify(
          channelDetail.name,
          channelDetail?.id
        )}`
      );
    } else {
      //  toast.error(response.data?.response?.data?.message);
      setMembershipError(
        "This content isn’t available for purchase at the moment. We’ve acknowledged your purchase request, and it should be accessible soon."
      );
    }
    setIsMembershipLoading(false);
    setIsDialogOpenMembership(false);
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };

  const statusClasses: { [key: string]: string } = {
    public: "bg-green-100 text-green-600",
    private: "bg-purple-100 text-purple-600",
    hidden: "bg-gray-100 text-gray-600",
    exclusive: "bg-blue-100 text-blue-600",
  };

  const capitalizeFirstLetter = (str: any) => {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  };

  const formattedPrivacyType = capitalizeFirstLetter(
    channelDetail?.privacy_type || "Public"
  );
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/channel/${id}`;

  if (loading) {
    return <ChannelDetailLoader />;
  }
  return (
    <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent text-white">
      <div className="flex items-center justify-between md:flex-nowrap flex-wrap-reverse gap-4 pb-5">
        {/* Left Section */}
        <div className="flex flex-row w-full">
          <div className="flex items-start sm:flex-row flex-col sm:gap-4 gap-2 w-full">
            <Image
              src={imageSrc}
              alt={`${channelDetail?.name || "Channel"} logo`}
              width={92}
              height={92}
              // priority
              onError={handleImageError}
              loading="lazy"
              className={`mr-4 ${
                imageSrc === fallbackUrl ? "object-contain" : "object-cover"
              } max-w-[92px] max-h-[92px] w-[92px] h-[92px] rounded-lg border border-gray-200 bg-gray-100`}
            />
            <div className="flex flex-col">
              <div className="flex items-start flex-wrap gap-3">
                <h3
                  id="channel-name-id"
                  className="text-2xl font-semibold sm:max-w-[500px] max-w-[200px] line-clamp-2 cursor-pointer"
                >
                  {channelDetail?.name || "Channel Name"}
                </h3>

                {account_type === ACCOUNT_TYPE?.CREATOR && (
                  <span
                    className={`text-xs font-medium px-2 mt-3 py-1 rounded-xl text-center leading-3 ${
                      statusClasses[
                        (channelDetail?.privacy_type || "Public").toLowerCase()
                      ]
                    }`}
                  >
                    {formattedPrivacyType}
                  </span>
                )}
              </div>
              <div className="flex space-x-2 text-sm mt-2 flex-wrap font-medium">
                <p>{channelDetail?.video_count || 0} Videos</p>
                <span className="text-[#999999]">|</span>
                <p>{channelDetail?.membership_count || 0} Members</p>
                {/* <span className="text-[#999999]">|</span>
                <p>{channelDetail?.views || 0} Views</p> */}
                {account_type === ACCOUNT_TYPE?.CREATOR && (
                  <>
                    {" "}
                    <span className="text-[#999999]">|</span>
                    <p>$ {channelDetail?.revenue || 0} Revenue</p>
                  </>
                )}
              </div>
              <div className="flex flex-row items-center gap-2">
                <p className="font-medium text-lg mt-2">
                  {channelDetail?.is_purchased ? (
                    <div className="flex flex-row">
                      <div className="flex flex-row gap-2 justify-center items-center text-[#40FF80]">
                        <div className="w-[22px] h-[22px] bg-[#40FF80] rounded-lg flex flex-row justify-center items-center">
                          <Check className=" text-black w-[18px] h-[18px]" />
                        </div>
                        <div className=" text-[18px] font-medium">
                          Purchased for $
                          {channelDetail?.purchase_amount?.toFixed(2) || "0.00"}{" "}
                        </div>
                      </div>
                    </div>
                  ) : (
                    `$${channelDetail?.membership_fee?.toFixed(2) || "0.00"}`
                  )}
                </p>
                <div className="flex flex-row gap-1">
                  <div className="flex flex-row mt-2 items-center gap-1 text-[14px] text-white font-semibold">
                    <Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />
                    {channelDetail?.average_rating?.toFixed(1) || 0}
                  </div>
                  {(channelDetail?.publish_reviews === true ||
                    account_type === ACCOUNT_TYPE?.CREATOR) && (
                    <div className="flex flex-row mt-2 items-center gap-1 text-[14px] text-[#808080] font-semibold">
                      ({channelDetail?.review_count})
                    </div>
                  )}
                </div>
                {account_type !== ACCOUNT_TYPE?.CREATOR && (
                  <div className="text-[14px] mt-2 font-medium">
                    by{" "}
                    <span
                      onClick={() =>
                        router.push(
                          `/creator/${slugify(
                            channelDetail?.creator_name,
                            channelDetail?.creator_id
                          )}`
                        )
                      }
                      className="underline cursor-pointer"
                    >
                      {channelDetail?.creator_name}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        {/* Right Section */}
        {account_type === ACCOUNT_TYPE?.CREATOR ? (
          <div className="flex flex-col items-end h-full flex-grow space-y-4">
            <div className="flex space-x-3 items-center">
              <Button
                variant="outline"
                className="bg-white hover:bg-none text-black w-14 cursor-pointer py-4 h-10"
                onClick={handleShareClick}
              >
                <Send className="" size={15} />
              </Button>
              {(userData?.package?.features.filter(
        (item: any) => item.feature_key === "live_streaming"
      )?.[0]?.feature_value !== "false" ||
      userData?.plan_name === "Protostar Creator Plan"||userData?.plan_name === "Super Star Plan"||userData?.plan_name === "Supernova Plan")&&
                (<Button
                  type="button"
                  onClick={handleLiveVideo}
                  className="flex items-center space-x-1 !px-4 !py-3 !h-fit"
                >
                  <Video fill="white" height={15} width={15} />
                  <span className="lg:block hidden">Live Video</span>
                </Button>)
              }
              <Button
                type="button"
                onClick={handleOpenVideoUploadModal}
                className="!px-4 !py-3 !h-fit"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-plus sm:!w-4 sm:!h-4 !w-5 !h-5"
                >
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>{" "}
                <span className="lg:block hidden"> Upload Video </span>
              </Button>
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                  <div className="cursor-pointer">
                    <EllipsisVertical />
                  </div>
                </PopoverTrigger>
                <PopoverContent
                  className="w-42 bg-white p-2 rounded-lg shadow-md"
                  align="end"
                  sideOffset={10}
                >
                  <div>
                    <div
                      className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md"
                      onClick={handleUpdateChannel}
                    >
                      Edit Channel
                    </div>
                    <div
                      className="cursor-pointer text-sm hover:bg-red-50 p-2 rounded-md text-red-600 flex items-center gap-2"
                      onClick={handleDeleteClick}
                    >
                      <Trash2 size={16} />
                      Delete Channel
                    </div>
                    {/* <div
                      className="text-sm hover:bg-gray-100 p-2 rounded-md cursor-pointer"
                      onClick={() => setIsDialogOpen(true)}
                    >
                      Hide Channel
                    </div> */}
                  </div>
                </PopoverContent>
              </Popover>
            </div>
            <div className="sm:flex flex-wrap hidden gap-2 mt-auto">
              {channelDetail?.tags?.filter((tag: any) => tag.trim() !== "")
                .length > 0 &&
                channelDetail?.tags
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
        ) : (
          <div className="flex flex-col items-end h-full flex-grow space-y-4">
            <div className="flex space-x-3 items-center">
              <Button
                variant="outline"
                className="bg-white hover:bg-none text-black w-14 h-[36px] cursor-pointer"
                // onClick={handleShare}
                onClick={() => setIsShareModalOpen(true)}
              >
                <Send className="" size={15} />
              </Button>
              {/* {!channelDetail?.is_purchased && <Button
                type="button"
                onClick={() => setIsDialogOpenMembership(true)}
                className="flex items-center space-x-1 !px-4 !py-3  h-[36px] bg-[#ffffff] text-[#D71E3A] hover:bg-gray-100"
              >
                <span>Add to Cart</span>
              </Button>} */}
              {!channelDetail?.is_purchased &&
                channelDetail?.creator_id !== userData.id && (
                  <Button
                    type="button"
                    onClick={() => {
                      if (account_type) {
                        setIsDialogOpenMembership(!isDialogOpenMembership);
                      } else {
                        setShowAuthModal(true);
                      }
                    }}
                    className="flex items-center space-x-1 !px-4 !py-3  h-[36px]"
                  >
                    <span>Buy Membership</span>
                  </Button>
                )}
            </div>
            <div className="sm:flex flex-wrap hidden gap-2 mt-auto">
              {channelDetail?.tags?.filter((tag: any) => tag.trim() !== "")
                .length > 0 &&
                channelDetail?.tags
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
        )}
      </div>
      <div className="w-full">
        {account_type === ACCOUNT_TYPE?.CREATOR ? (
          <VideoList
            handleOpenModal={handleOpenModal}
            handleCloseModal={handleCloseModal}
            channel={channelDetail}
            account_type={ACCOUNT_TYPE.CREATOR}
          />
        ) : (
          <WatcherVideoList
            onOpenModal={() => {
              if (account_type) {
                setIsDialogOpenMembership(!isDialogOpenMembership);
              } else {
                setShowAuthModal(true);
              }
            }}
            setCallbackUrl={setCallbackUrl}
            channel={channelDetail}
            account_type={account_type}
          />
        )}
      </div>
      <DeleteChannelDialog
        isOpen={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        channelName={channelDetail?.name}
      />
      <MembershipModal
        openBuyMembership={isDialogOpenMembership}
        onOpenChange={() => {
          setIsDialogOpenMembership(!isDialogOpenMembership);
        }}
        onConfirm={onConfirm}
        membershipError={membershipError} // pass error
        setMembershipError={setMembershipError} // pass setter
        isLoading={isMembershipLoading}
      />

      <UploadVideoMinutesLimit
        open={isModalUploadMinutes}
        onOpenChange={() => {
          setIsModalUploadMinutes(false);
          setLoading(false);
          //@ts-ignore
          setRefreshChannel((pre) => !pre);
        }}
        subText={
          "You've exceeded your upload limit. Purchase an additional 20 minutes for just $5 to continue uploading."
        }
        title={"Upload Limit Reached "}
        channel_id={Number(id)}
        onConfirm={onConfirmUploadMinutes}
      />
      {/* <ShareModal
      isOpen={isShareModalOpen}
      onClose={() => setIsShareModalOpen(false)}
      shareUrl={window.location.href} */}
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setType={setType}
        setShowModal={setShowModal}
        showCross={
          (account_type === undefined || account_type === "") &&
          channel?.privacy_type === "private"
            ? false
            : true
        }
        modal={
          (account_type === undefined || account_type === "") &&
          channel?.privacy_type === "private"
            ? true
            : false
        }
        callbackUrl={callbackUrl}
      />

      <LoginAsPopup
        closeIcon={() => setShowModal(false)}
        method="Signup"
        open={showModal}
        showCross={
          (account_type === undefined || account_type === "") &&
          channel?.privacy_type === "private"
            ? false
            : true
        }
        modal={
          (account_type === undefined || account_type === "") &&
          channel?.privacy_type === "private"
            ? false
            : true
        }
        callbackUrl={callbackUrl}
      />

      {isShareModalOpen && (
        <SocialShare
          id={id}
          url={unique_url}
          title={channelDetail?.name}
          imageUrl={channelDetail?.thumbnail_url}
          onClose={() => setIsShareModalOpen(false)}
          type="channel"
        />
      )}
      <UpgradePlanModal
        title="Upgrade Required"
        subText=" This feature is unavailable on your current plan. Upgrade now to unlock contact details and gain access."
        open={showLimitChannel}
        onOpenChange={() => setSHowLImitChannel(false)}
      />

      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {setIsDeleteDialogOpen(false);}}
        onConfirm={handleDeleteChannel}
        title="Do you want to delete this channel?"
        description="Are you sure you want to delete this channel? This action cannot be undone and will delete all videos in this channel."
        confirmText="Delete"
        cancelText="Cancel"
        itemName={channelDetail?.name}
        itemType="channel"
      />
    </div>
  );
};

export default ChannleDetailPage;
