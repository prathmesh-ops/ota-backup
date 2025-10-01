// @ts-nocheck
/* eslint-disable */
import {
  MoreHorizontal,
  Eye,
  MessageSquare,
  Star,
  MoreVertical,
  Dot,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import VideoUploadPopup from "../channel/videoUpload";
import Modal from "../model/Model";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import PublishModal from "./publishModal";
import FeatureModal from "./featureModal";
import { useGlobal } from "@/context/gloabl-context";
import tippy from "tippy.js";
import Loader from "../common/Loader";
import Api from "@/services/ApiServices";
import PromoteVideoModal from "./promoteVideoModal";
import PromotedVideoLimit from "../common/PromotedVideoLmit";
import DynamicHTML from "../channel/dynamicHtml";
import { stripHtml } from "@/utils/truncateText";
import { optimizeImage } from "@/constants/utils/imageOptimiza";
import UploadVideoMinutesLimit from "../common/UploadVideoMinutesLimit";
import { toast } from "react-toastify";
import { formatText, slugify } from "@/utils/text_utils";
import DeleteConfirmationDialog from "../ui/delete-confirmation-dialog";

export type Video = {
  id: string;
  title: string;
  type: "Free" | "Exclusive" | "Included in Membership";
  status: "Draft" | "Published";
  views: number;
  comments: number;
  reviews: number;
  image: string;
  disc: string;
};

export const columns: any = [
  {
    header: "Title",
    id: "title",
    accessorKey: "title",
    cell: ({ row }: any) => {
      return <CellTag row={row.original} />;
    },
  },
  {
    accessorKey: "access_type",
    header: () => <div className="text-left">Type</div>,
    cell: ({ row }: any) => {
      return (
        <div className="text-[12px] capitalize  inter text-[#202020] gap-1 font-medium flex flex-col">
          {row.original?.is_promoted && (
            <Badge
              variant="outline"
              className="border-0  w-[95px] h-[18px] text-center bg-primary-default hover:bg-primary-default font-normal text-white text-[11px] rounded-full"
            >
              HIGHLIGHTED
            </Badge>
          )}
          <div className="px-3 w-fit">
            {row.getValue("access_type") !== "membership" &&
              row.getValue("access_type")}
          </div>
          {row.getValue("access_type") === "membership" && (
            <div className="px-3 w-fit">
              <div>Included in</div>
              <div>Membership</div>
            </div>
          )}

          {row.original.is_featured ? (
            <div className="text-[#8B6DFF] flex flex-row items-center -mt-2 text-[12px]">
              {" "}
              <Dot size={35} className="" />{" "}
              <div className="-ml-2">Featured Video</div>
            </div>
          ) : row.original.access_type === "exclusive" ? (
            <div className=" flex px-2 flex-row items-center  text-[12px]">
              {" "}
              <div className="ml-1 -mt-2">${row.original.price}</div>
            </div>
          ) : (
            ""
          )}
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: () => <div className="text-center">Status</div>,
    cell: ({ row }: any) => {
      const status = row.getValue("status") as string;
      return (
        <div className="flex flex-col items-center justify-center">
          <div>
            <Badge
              variant="outline"
              className={
                status === "draft" && row.original.mux_status === "errored"
                  ? "!bg-[#ffffff] max-w-fit !text-[#fc4141] border-0 text-center capitalize font-normal text-[11px] rounded-full flex justify-center items-center"
                  : status === "published" &&
                    row.original.mux_status !== "processing"
                  ? "!bg-[#D8F5E9] max-w-fit !text-[#0C5132] border-0 text-center capitalize font-normal text-[11px] rounded-full flex justify-center items-center"
                  : "bg-[#EEEEEE] max-w-fit text-black rounded-full font-normal text-[11px] capitalize border-0"
              }
            >
              {row.original.mux_status === "ready" ||
              row.original.mux_status === "idle"
                ? status
                : row.original.mux_status === "processing"
                ? "Processing"
                : row.original.mux_status === "errored"
                ? "Errored"
                : "Draft"}
            </Badge>
          </div>
          {/* {row.original.mux_status === "errored" && (
              <div className=" flex flex-col items-center text-[10px] font-semibold text-[#fc4141]">
                <div>An error occurred.</div>
                <div> Please reupload the video.</div>
              </div>
          )} */}
        </div>
      );
    },
  },
  // {
  //   accessorKey: "views",
  //   header: () => (
  //     <div className="text-center flex flex-row justify-center items-center justify-end gap-2">
  //       {" "}
  //       Views
  //     </div>
  //   ),
  //   cell: ({ row }: any) => {
  //     return (
  //       <div className="text-center text-gray-600">
  //         {row.getValue("views") === 0
  //           ? 0
  //           : row.getValue("views") < 1000
  //           ? row.getValue("views")
  //           : (row.getValue("views") / 1000).toFixed(0) + "k"}
  //       </div>
  //     );
  //   },
  // },
  {
    accessorKey: "comments",
    header: () => (
      <div className="text-center flex flex-row justify-center items-center justify-end gap-2 ">
        {" "}
        Comments
      </div>
    ),
    cell: ({ row }: any) => {
      return (
        <div
          className={`text-center text-[${
            row.getValue("comments") !== 0 && "#D71E3A"
          }] ${row.getValue("comments") !== 0 && "underline"}`}
        >
          {row.getValue("comments")}
        </div>
      );
    },
  },
  {
    header: () => <div className="">Actions</div>,
    id: "actions",
    cell: ({ row }: any) => {
      return <ActionsTag row={row.original} />;
    },
  },
];

const CellTag = (row) => {
  const router = useRouter();
  const { channelDetail } = useGlobal();
  const [isLoading, setIsLoading] = useState(true);
  const { id } = router.query;
  const handleClick = (channel) => {
    if (
      (channel.mux_status === "ready" || channel.mux_status === "idle") &&
      channel?.mux_status !== "errored"
    ) {
      router.push(
        {
          pathname: `/channel/${slugify(
            channel.channel_name,
            channel?.channel_id
          )}/video/${slugify(channel.title, channel.id)}`,
          query: {
            video_id: channel.id,
            video_name: channel.title,
            description: channel.description,
            channel_name: channelDetail?.name,
            channel_id: channelDetail?.id,

            // Add other relevant details as needed
          },
        },
        `/channel/${slugify(
          channel.channel_name,
          channel?.channel_id
        )}/video/${slugify(channel.title, channel.id)}`, // This is the URL that will be shown in the browser
        { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
      );
    }
  };
  useEffect(() => {
    tippy(`#video-title-${row.row.id}`, {
      content: row.row.title || "Channel Name",
      placement: "top",
      maxWidth: "400px",
    });
    // tippy(`#video-description-${row.row.id}`, {
    //   content: row.row.description || "Channel Name",
    //   placement: 'bottom',
    //   maxWidth:"none",
    // });
  }, [row.row.id]);

  useEffect(() => {}, [row.row.id]);

  return (
    <div
      onClick={() => handleClick(row.row)}
      className={`flex flex-row items-start gap-4 my-2 ml-2 ${
        row?.row?.mux_status === "ready" ||
        row?.row?.mux_status === "errored" ||
        row?.row?.mux_status === "idle"
          ? "cursor-pointer"
          : "cursor-default"
      }`}
    >
      <div className="!w-[100px]">
        {/* {isLoading && (
        <div className="flex justify-center items-center space-x-2">
        <div className="w-8 h-8 border-4 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
      </div>
      )} */}
        <Image
          width={100}
          height={50}
          // alt={row.getValue("title")}
          src={
            row.row.mux_status === "errored" ||
            row.row.mux_status === "processing"
              ? "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"
              : row?.row?.thumbnail_url
              ? row?.row?.thumbnail_url
              : row.row.playbackInfo.playback_id
              ? !row.row.playbackInfo.is_drm
                ? `https://image.mux.com/${row.row.playbackInfo.playback_id}/animated.gif`
                : `https://image.mux.com/${row.row.playbackInfo.playback_id}/animated.gif?token=${row.row.playbackInfo.gif_token}`
              : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"
          }
          className="object-cover rounded-[6px] w-[100px] h-[62px] min-w-[100px] min-h-[62px]"
          // onLoadingComplete={() => setIsLoading(false)}
          loading="lazy"
          unoptimized
        />
      </div>
      <div className="flex flex-col gap-1">
        <div
          id={`video-title-${row.row.id}`}
          className="text-[14px] font-semibold inter capitalize text-[#202020] line-clamp-2 text-ellipsis"
        >
          {row.row.title}
        </div>
        <div
          id={`video-description-${row.row.id}`}
          className="text-[13px] w-[300px] font-medium inter text-[#999999] w-3/4 overflow-hidden text-ellipsis line-clamp-2"
        >
          {/* <DynamicHTML htmlContent={row?.row?.description} /> */}
          {stripHtml(row.row.description)}
        </div>
        {row?.row?.mux_status === "errored" && (
          <div className="text-red-600 text-[12px]">
            Error Details: The input file was not a valid video or audio file.
            Please reupload the video.
          </div>
        )}
      </div>
    </div>
  );
};

const ActionsTag = (row) => {
  const [isModalOpenVideo, setIsModalOpenVideo] = useState<boolean>(false);
  const [isModalOpenPublish, setIsModalOpenPublish] = useState<boolean>(false);
  const [isModalOpenFeature, setIsModalOpenFeature] = useState<boolean>(false);
  const [isModalOpenPromote, setIsModalOpenPromote] = useState<boolean>(false);
  const [isModalOpenPromoteLimit, setIsModalOpenPromoteLimit] =
    useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<any>(false);
  const dropdownRef = useRef(null);
  const [isModalUploadMinutes, setIsModalUploadMinutes] =
    useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const { setRefreshChannel } = useGlobal();
  const router = useRouter();

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";

  const toggleDropdown = () => {
    setIsOpen(!isOpen);
  };
  const onCloseFeature = () => {
    setIsModalOpenFeature(false);
  };
  const onClosePromote = () => {
    setIsModalOpenPromote(false);
  };
  const onClosePromoteLimit = () => {
    setIsModalOpenPromoteLimit(false);
  };
  const onClose = () => {
    setIsModalOpenPublish(false);
  };
  const [videoDetails, setVideoDetails] = useState(null);
  const handleCloseModalVideo = () => {
    setIsModalOpenVideo(false);
  };
  const handleClickOutside = (event) => {
    if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
      setIsOpen(false);
    }
  };
  useEffect(() => {
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);
  const onCLickPromote = (data) => {
    setIsModalOpenPromote(true);
    setVideoDetails(data);
  };
  const onConfirmUploadMinutes = async () => {
    const response = await Api.uploadMinutesPurchase();
    if (response.status) {
      localStorage.setItem("clientKey", response.data?.data.client_secret);
      router.push(
        `/payments/upload-minutes?channel_id=${slugify(
          videoDetails.channel_name,
          videoDetails?.channel_id
        )}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsModalUploadMinutes(!isModalUploadMinutes);
  };

  const handleDeleteVideo = async () => {
    try {
      const response = await Api.deleteVideo(videoDetails.id);
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      if (response.status && response.data.success) {
        setTimeout(() => {
          if (setRefreshChannel) {
            setRefreshChannel((prev) => !prev);
          }
        }, 1500);
      }
      return response.data;
    } catch (error) {
      console.error("Error deleting video:", error);
      // Return a formatted error response
      return {
        success: false,
        message: "An unexpected error occurred while deleting the video",
      };
    }
  };

  return (
    <>
      <DropdownMenu ref={dropdownRef}>
        <DropdownMenuTrigger asChild>
          <Button
            onClick={toggleDropdown}
            variant="destructive"
            className={`w-[96px] !h-[32px] bg-white hover:bg-gray-100 px-2 text-gray-700 border border-[#D1D5DB] ${
              row.row.mux_status === "ready" || row.row.mux_status === "errored"
                ? "cursor-pointer"
                : "cursor-default"
            }`}
            disabled={row.row.mux_status === "processing"}
          >
            Actions <ChevronDown />
          </Button>
        </DropdownMenuTrigger>
        {isOpen && (
          <DropdownMenuContent align="end">
            {row.row?.mux_status !== null &&
              row.row?.mux_status !== "errored" && (
                <DropdownMenuItem
                  onClick={(e) => {
                    setIsModalOpenPublish(true);
                    setVideoDetails(row.row);
                  }}
                >
                  {row.row?.status === "published"
                    ? "Unpublish Video"
                    : "Publish video"}
                </DropdownMenuItem>
              )}
            <DropdownMenuItem
              onClick={(e) => {
                setIsModalOpenVideo(true);
                setVideoDetails(row.row);
              }}
            >
              Edit Details
            </DropdownMenuItem>
            {!row?.row?.is_promoted && row?.row?.status === "published" &&row.row.mux_status !== "errored" && (
              <DropdownMenuItem
                onClick={(e) => onCLickPromote(row.row)}
                className="cursor-pointer"
              >
                Highlight Video
              </DropdownMenuItem>
            )}
            {row.row?.access_type === "free" && row.row.mux_status !== "errored"&&
              row.row?.status === "published" && (
                <DropdownMenuItem
                  onClick={(e) => {
                    setIsModalOpenFeature(true);
                    setVideoDetails(row.row);
                  }}
                >
                  {row.row?.is_featured
                    ? "Remove from featured video"
                    : "Set as featured video"}
                </DropdownMenuItem>
              )}
            <DropdownMenuItem
              className="text-red-600 focus:text-red-600"
              onClick={(e) => {
                setVideoDetails(row.row);
                setIsDeleteDialogOpen(true);
              }}
            >
              Delete Video
            </DropdownMenuItem>
          </DropdownMenuContent>
        )}
      </DropdownMenu>
      {isModalOpenVideo && (
        <div className="fixed inset-0   flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto  ">
          <div className="max-w-7xl w-full mt-[120px] ">
            <VideoUploadPopup
              handleCloseModalVideo={handleCloseModalVideo}
              videoDetails={videoDetails}
              setIsModalUploadMinutes={setIsModalUploadMinutes}
            />
            {/* <button
              onClick={handleCloseModalVideo}
              className="absolute top-2 right-2 text-gray-600 hover:text-gray-800"
            >
              Close
            </button> */}
          </div>
        </div>
      )}
      <PublishModal
        isPublished={videoDetails?.status === "published"}
        videoDetails={videoDetails}
        isOpen={isModalOpenPublish}
        onClose={onClose}
      />
      <UploadVideoMinutesLimit
        open={isModalUploadMinutes}
        onOpenChange={() => {
          setIsModalUploadMinutes(false);
          setRefreshChannel((pre) => !pre);
        }}
        subText={
          "You've exceeded your upload limit. Purchase an additional 20 minutes for just $5 to continue uploading."
        }
        title={"Upload Limit Reached "}
        channel_id={Number(videoDetails?.channel_id)}
        onConfirm={onConfirmUploadMinutes}
      />
      <FeatureModal
        isFeatured={videoDetails?.is_featured}
        videoDetails={videoDetails}
        isOpen={isModalOpenFeature}
        onClose={onCloseFeature}
      />
      <PromoteVideoModal
        isFeatured={videoDetails?.is_featured}
        videoDetails={videoDetails}
        isOpen={isModalOpenPromote}
        onClose={onClosePromote}
        setIsModalOpenPromoteLimit={setIsModalOpenPromoteLimit}
      />
      <PromotedVideoLimit
        videoDetails={videoDetails}
        open={isModalOpenPromoteLimit}
        onClose={onClosePromoteLimit}
      />
      <DeleteConfirmationDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => setIsDeleteDialogOpen(false)}
        onConfirm={handleDeleteVideo}
        title="Do you want to delete this video?"
        description={
          videoDetails?.is_featured
            ? "Are you sure you want to delete this video? This action cannot be undone. Deleting this video will also remove it as the featured video from your channel."
            : "Are you sure you want to delete this video? This action cannot be undone."
        }
        confirmText="Delete"
        cancelText="Cancel"
        itemName={videoDetails?.title}
        itemType="video"
      />
    </>
  );
};
