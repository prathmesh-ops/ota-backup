//@ts-nocheck
/* eslint-disable */
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Send, Video, EllipsisVertical, Check, Star } from "lucide-react";
import { useCallback, useEffect, useState, ReactNode, useRef } from "react";
import { useRouter } from "next/router";
import { withPrivate } from "@/utils/routeProtect";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import CreateChannelPopUp from "@/components/model/CreateChannelPopUp";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import Api from "@/services/ApiServices";
import VideoUploadPopup from "@/components/channel/videoUpload";
import Loader from "@/components/common/Loader";
import Modal from "@/components/model/Model";
import { useGlobal } from "@/context/gloabl-context";
import VideoList from "../video/list";

import tippy from "tippy.js";
import DeleteChannelDialog from "@/components/channel/HidePopup";
import LiveVideoPopup from "@/components/channel/LiveVideoPopup";
import WatcherVideoList from "@/components/watcher/channelDetails";
import { MembershipModal } from "@/components/channel/BuyMembership";
import ChannelDetailLoader from "@/components/skelton_loader/ChannelDetailLoader";
import Head from "next/head";
import { SocialShare } from "@/components/social_share/SocialLink";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import PlayListDeleteModal from "@/components/common/PlayListDeleteModal";
import DeleteConfirmationDialog from "@/components/ui/delete-confirmation-dialog";
import { toast } from "react-toastify";

interface ChannelDetailProps {
  handleOpenModal: (content: ReactNode) => void;
  handleCloseModal: () => void;
}

const ChannelDetailPage = ({
  handleOpenModal,
  handleCloseModal,
}: ChannelDetailProps) => {
  const router = useRouter();
  const { channelId: id } = router.query;
  const {
    channelDetail,
    refreshChannel,
    setChannelDetail,
    account_type,
    channelRefreshOnNotification,
  } = useGlobal();
  const [channel, setChannel] = useState(null);
  const [videosList, setVideosList] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isModalOpenVideo, setIsModalOpenVideo] = useState<boolean>(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [selectedOption, setSelectedOption] = useState<string>("All Statuses");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [isDialogOpenDelete, setIsDialogOpenDelete] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isTruncated, setIsTruncated] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const textRef = useRef<HTMLDivElement>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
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
  const [imageSrc, setImageSrc] = useState("");

  // Check if the text is truncated based on its scrollHeight vs clientHeight
  useEffect(() => {
    if (textRef.current) {
      setIsTruncated(
        textRef.current.scrollHeight > textRef.current.clientHeight
      );
    }
  }, [channel?.description]);
  const handleConfirmDelete = () => {
    setIsDialogOpen(false);
  };

  const fetchChannelData = async () => {
    try {
      const response = await Api.getChannelDetailsById(Number(id));
      if (response.status == true) {
        setChannel(response.data);
        setLoading(false);
      }
    } catch (error) {}
  };

  const fetchChannelDataCreator = async () => {
    try {
      const response = await Api.getChannelDetailsByIdForCreator(Number(id));
      if (response.status == true) {
        setChannel(response.data);
        setLoading(false);
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (id) {
      setLoading(true);
      if (
        account_type === ACCOUNT_TYPE?.CREATOR ||
        account_type === ACCOUNT_TYPE?.WATCHER ||
        account_type === ACCOUNT_TYPE?.ADMIN
      ) {
        fetchChannelDataCreator();
      } else {
        fetchChannelData();
      }
    }
  }, [id, refreshChannel, channelRefreshOnNotification]);

  const handleUpdateChannel = () => {
    handleOpenModal(
      <CreateChannelPopUp
        closeIcon={handleCloseModal}
        updateState={true}
        channelData={channel}
        channelId={id}
        isFromAdmin={true}
      />
    );
    setIsPopoverOpen(false); // Close the Popover
  };

  const handleLiveVideo = () => {
    handleOpenModal(<LiveVideoPopup closeIcon={handleCloseModal} />);
  };

  const handleOpenVideoUploadModal = () => {
    handleOpenModal(
      <VideoUploadPopup handleCloseModalVideo={handleCloseModal} />
    );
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
    channel?.privacy_type || "Public"
  );

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };
  useEffect(() => {
    tippy(`#channel-name-deatils1`, {
      content: channel?.name || "Channel Name",
      placement: "top",
      maxWidth: "none",
    });
    setImageSrc(validateUrl(channel?.thumbnail_url));
  }, [channel]);
  const onConfirm = async () => {
    const response = await Api.channelSubscription(channel.id);
    if (response.status) {
      localStorage.setItem("clientKey", response.data.client_secret);
      router.push(
        `/payments/channel/${channel.name}=${channel.membership_fee}/${channel.id}?channel_id=${channel.id}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  useEffect(() => {
    if (!account_type && channel?.privacy_type === "private") {
      setShowAuthModal(true);
    }
  }, []);
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  const handleDeleteChannel = async () => {
    try {
      // First check if channel has videos before attempting deletion
      const videoCount = channel?.video_count || 0;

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
      if (response.status) {
        // If successful, we'll redirect after the dialog is closed
        if(response.data.success){
        setTimeout(() => {
          router.back();
        }, 1500);
      }
      }
      return response.data;
    } catch (error) {
      console.error("Error deleting channel:", error);
      // Return a formatted error response
      return {
        data: {
          success: false,
          message: "An unexpected error occurred while deleting the channel",
        },
        statusCode: 500,
        timestamp: new Date().toISOString(),
      };
    }
  };
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url_two = `${BaseUrl}/channel/${id}`;
  return loading ? (
    <ChannelDetailLoader />
  ) : (
    <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent text-white">
      <div className="flex items-center justify-between md:flex-nowrap flex-wrap-reverse gap-4 pb-5">
        {/* Left Section */}
        <div className="flex flex-col items-start">
          <div className="flex items-center mt-2">
            <Image
              src={imageSrc}
              alt={`${channel?.name || "Channel"} logo`}
              width={92}
              height={92}
              priority
              onError={handleImageError}
              className={`mr-4 ${
                imageSrc === fallbackUrl ? "object-contain" : "object-cover"
              } max-w-[92px] max-h-[92px] w-[92px] h-[92px] rounded-lg border border-gray-200 bg-gray-100`}
            />
            <div className="flex flex-col">
              <div className="flex flex-col items-start">
                <div className="flex flex-row items-start">
                  <div
                    id="channel-name-deatils1"
                    className="text-2xl font-semibold sm:max-w-[500px] max-w-[200px] truncate overflow-hidden whitespace-nowrap text-ellipsis"
                  >
                    {channel?.name || "Channel Name"}
                  </div>
                  <span
                    className={`text-xs mt-2 font-medium px-2 py-1 rounded-xl ml-3 text-center leading-3 ${
                      statusClasses[
                        (channel?.privacy_type || "Public").toLowerCase()
                      ]
                    }`}
                  >
                    {formattedPrivacyType}
                  </span>
                </div>
                {/* <div className="flex flex-row items-start">
                  <div
                    ref={textRef}
                    className={`text-sm mt-1 font-medium text-ellipsis  max-w-[600px] cursor-pointer ${
                      isExpanded ? "line-clamp-none" : "line-clamp-1"
                    }`}
                  >
                    {channel?.description || "Channel description"}
                  </div>
                  {isExpanded && (
                    <span
                      className="text-primary-dark ml-2 text-[12px] mt-2 cursor-pointer"
                      onClick={() => setIsExpanded(false)}
                    >
                      Show Less
                    </span>
                  )}
                  {isTruncated && !isExpanded && (
                    <span
                      className="text-primary-dark -ml-2 mt-2 text-[12px] cursor-pointer"
                      onClick={() => setIsExpanded(true)}
                    >
                      Show More
                    </span>
                  )}
                </div> */}
              </div>
              <div className="flex space-x-2 text-sm mt-2 flex-wrap font-medium">
                <p>{channel?.video_count || 0} Videos</p>
                <span className="text-[#999999]">|</span>
                <p>{channel?.membership_count || 0} Members</p>
                {/* <span className="text-[#999999]">|</span>
                <p>{channel?.views || 0} Views</p> */}
                {account_type === ACCOUNT_TYPE?.CREATOR && (
                  <>
                    {" "}
                    <span className="text-[#999999]">|</span>
                    <p>${channel?.revenue || 0} Revenue</p>
                  </>
                )}
              </div>
              <div className="flex flex-row items-center gap-2">
                <p className="font-medium text-lg mt-2">
                  ${channel?.membership_fee?.toFixed(2) || "0.00"}
                </p>
                <div className="flex flex-row gap-1">
                  <div className="flex flex-row mt-2 items-center gap-1 text-[14px] text-white font-semibold">
                    <Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />
                    {channel?.average_rating?.toFixed(1) || 0}
                  </div>
                  {(channel?.publish_reviews === true ||
                    account_type === ACCOUNT_TYPE?.CREATOR) && (
                    <div className="flex flex-row mt-2 items-center gap-1 text-[14px] text-[#808080] font-semibold">
                      ({channel?.review_count})
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* Right Section */}
        <div className="flex flex-col items-end h-full flex-grow space-y-4">
          <div className="flex space-x-3 items-center">
            {/* <Button
              variant="outline"
              className="bg-white hover:bg-none text-black w-14  py-4 h-10"
              onClick={handleShareClick}
            >
              <Send className="" size={15} />
            </Button> */}
            {/* <Button
                type="button"
                onClick={handleLiveVideo}
                className="flex items-center space-x-1 !px-4 !py-3 !h-fit"
              >
                <Video fill="white" height={15} width={15} />
                <span className="lg:block hidden">Live Video</span>
              </Button> */}
            {/* <Button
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
            </Button> */}
            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
              <PopoverTrigger asChild>
                <div className="cursor-pointer">
                  <EllipsisVertical />
                </div>
              </PopoverTrigger>
              <PopoverContent
                className="w-[140px] bg-white p-2 rounded-lg shadow-md"
                align="end"
                sideOffset={10}
              >
                <div>
                  <div
                    className="cursor-pointer text-sm hover:bg-none p-2  rounded-md"
                    onClick={handleUpdateChannel}
                  >
                    Edit Channel
                  </div>
                  {/* To Do: Need to consider during enhancement */}
                  {/* <div
                      className="text-sm hover:bg-gray-100 p-2 rounded-md cursor-pointer"
                      onClick={() => setIsDialogOpen(true)}
                    >
                      Hide Channel
                    </div> */}
                  <div
                    className="cursor-pointer text-sm hover:bg-red-50 p-2 rounded-md text-red-600"
                    onClick={() => {setIsDeleteDialogOpen(true);setIsPopoverOpen(false)}}
                  >
                    Delete Channel
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <div className="sm:flex flex-wrap hidden gap-2 mt-auto">
            {channel?.tags?.filter((tag) => tag.trim() !== "").length > 0 &&
              channel?.tags
                .filter((tag) => tag.trim() !== "")
                .map((tag, index) => (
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
      <div className="w-full">
        <VideoList
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
          channel={channel}
          account_type={account_type}
        />
      </div>

      <MembershipModal
        openBuyMembership={isDialogOpenMembership}
        onOpenChange={() => {
          setIsDialogOpenMembership(!isDialogOpenMembership);
        }}
        onConfirm={onConfirm}
      />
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
      />

      <LoginAsPopup
        closeIcon={() => setShowModal(false)}
        method={type}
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
        open={showModal}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {setIsDeleteDialogOpen(false);}}
        onConfirm={handleDeleteChannel}
        title="Do you want to delete this channel?"
        description="Are you sure you want to delete this channel? This action can not be undone and will delete all videos in this channel."
        confirmText="Delete"
        cancelText="Cancel"
        itemName={channel?.name}
        itemType="channel"
      />
      {isShareOpen && (
        <SocialShare
          id={id}
          url={unique_url_two}
          title={channel?.name}
          imageUrl={channel?.thumbnail_url}
          onClose={() => setIsShareOpen(false)}
          type="channel"
        />
      )}
    </div>
  );
};

export default ChannelDetailPage;
