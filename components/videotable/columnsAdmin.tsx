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
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";

import { useGlobal } from "@/context/gloabl-context";
import tippy from "tippy.js";
import Api from "@/services/ApiServices";
import VideoUploadPopup from "@/components/channel/videoUpload";
import PublishModal from "@/components/videotable/publishModal";
import FeatureModal from "@/components/videotable/featureModal";
import PromoteVideoModal from "@/components/videotable/promoteVideoModal";
import PromotedVideoLimit from "@/components/common/PromotedVideoLmit";
import VideoUploadPopupAdmin from "../channel/videoUploadPopupAdmin";
import VideoUploadChannelPopupAdmin from "../channel/channelAdmin/videoUploadChannelAdmin";
import DynamicHTML from "../channel/dynamicHtml";
import { stripHtml } from "@/utils/truncateText";
import DeleteConfirmationDialog from "../ui/delete-confirmation-dialog";
import { toast } from "react-toastify";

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

export const Columns: any = [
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
        <div className="flex justify-center">
          <Badge
            variant="outline"
            className={
              status === "draft" && row.original.mux_status === "errored"
                ? "!bg-[#f5d8d8] !text-[#fc4141] border-0 text-center capitalize font-normal text-[11px] rounded-full flex justify-center items-center"
                : status === "published"
                ? "!bg-[#D8F5E9] !text-[#0C5132] border-0 text-center capitalize font-normal text-[11px] rounded-full flex justify-center items-center"
                : "bg-[#EEEEEE] text-black rounded-full font-normal text-[11px] capitalize border-0"
            }
          >
            {row.original.mux_status === "ready"
              ? status
              : row.original.mux_status === "processing"
              ? "Processing"
              : row.original.mux_status === "errored"
              ? "Errored"
              : "Draft"}
          </Badge>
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

const CellTag = (row: any) => {
  const router = useRouter();
  const { channelDetail } = useGlobal();
  const [isLoading, setIsLoading] = useState(true);
  const { id, channelId } = router.query;
  const handleClick = (channel: any) => {
    if (channel?.mux_status !== null && channel?.mux_status !== "errored") {
      if (router.pathname.includes("/admin/channel")) {
        router.push(
          {
            pathname: `/admin/channel/${row.row?.channel_id}/video/${row.row.id}`,
            query: {
              admin_video_profile_id: row.row.id,
              admin_video_profile_name: row.row.title,
              admin_channel_profile_name: row.row?.channel_name,
              admin_channel_profile_id: row.row?.channel_id,

              // Add other relevant details as needed
            },
          },
          `/admin/channel/${row.row?.channel_id}/video/${row.row.id}`, // This is the URL that will be shown in the browser
          { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      } else {
        router.push(
          {
            pathname: `/admin/creator-details/${id}/channels/${channelId}/video/${row.row.id}`,
            query: {
              admin_profile_video_id: row.row.id,
              admin_profile_video_name: row.row.title,
              admin_profile_description: row.row.description,
              admin_profile_channel_name: row.row?.channel_name,
              admin_profile_channel_id: channelId,

              // Add other relevant details as needed
            },
          },
          `/admin/creator-details/${id}/channels/${channelId}/video/${row.row.id}`, // This is the URL that will be shown in the browser
          { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      }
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
      className={`flex flex-row items-start gap-4 my-3 ml-3 ${
        row.row?.mux_status !== null ? "cursor-pointer" : "cursor-default"
      }
      `}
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
            row?.row?.thumbnail_url
              ? row?.row?.thumbnail_url
              : row.row.playbackInfo.playback_id
              ? !row.row.playbackInfo.is_drm
                ? `https://image.mux.com/${row.row.playbackInfo.playback_id}/animated.gif`
                : `https://image.mux.com/${row.row.playbackInfo.playback_id}/animated.gif?token=${row.row.playbackInfo.gif_token}`
              : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"
          }
          className="object-cover rounded-[6px] w-[100px] h-[62px] min-w-[100px] min-h-[62px]"
          // onLoadingComplete={() => setIsLoading(false)}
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
          {stripHtml(row.row.description)}
        </div>
      </div>
    </div>
  );
};

const ActionsTag = (row: any) => {
  const [isModalOpenVideo, setIsModalOpenVideo] = useState<boolean>(false);
  const [isModalOpenPublish, setIsModalOpenPublish] = useState<boolean>(false);
  const [isModalOpenFeature, setIsModalOpenFeature] = useState<boolean>(false);
  const [isModalOpenPromote, setIsModalOpenPromote] = useState<boolean>(false);
  const [isModalOpenPromoteLimit, setIsModalOpenPromoteLimit] = useState<boolean>(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState<boolean>(false);
  const [isOpen, setIsOpen] = useState<any>(false);
  const dropdownRef = useRef(null);
  const router = useRouter();
  const { setRefreshChannel } = useGlobal();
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
  const handleClickOutside = (event: any) => {
    if (dropdownRef.current && !dropdownRef.current?.contains(event.target)) {
      setIsOpen(false);
    }
  };

  const handleDeleteVideo = async () => {
    try {
      const response = await Api.deleteVideo(videoDetails.id);
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      if (response.status) {
        // If successful, refresh the video list
        if(response.data.success){
        // setTimeout(() => {
          // if (setRefreshChannel) {
          // } else {
          //   // Fallback if setRefreshChannel is not available
          //   // window.location.reload();
          // }
        // }, 1500);
      }
      }
      return response.data;
    } catch (error) {
      console.error("Error deleting video:", error);
      // Return a formatted error response
      return {
        data: {
          success: false,
          message: "An unexpected error occurred while deleting the video",
        },
        statusCode: 500,
        timestamp: new Date().toISOString(),
      };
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
            disabled={row?.row?.mux_status === "processing"}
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
            <DropdownMenuItem
              onClick={(e) => {
                setVideoDetails(row.row);
                setIsDeleteDialogOpen(true);
              }}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              Delete Video
            </DropdownMenuItem>
            {/* {!row?.row?.is_promoted && (
              <DropdownMenuItem
                onClick={(e) => onCLickPromote(row.row)}
                className="cursor-pointer"
              >
                Promote Video
              </DropdownMenuItem>
            )} */}
            {/* {row.row?.access_type === "free" &&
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
              )} */}
          </DropdownMenuContent>
        )}
      </DropdownMenu>
      {isModalOpenVideo && (
        <div className="fixed inset-0   flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-20 overflow-y-auto ">
          <div className="max-w-7xl w-full mt-[120px] ">
            {router.pathname.includes("/admin/channel") ? (
              <VideoUploadChannelPopupAdmin
                handleCloseModalVideo={handleCloseModalVideo}
                videoDetails={videoDetails}
              />
            ) : (
              <VideoUploadPopupAdmin
                handleCloseModalVideo={handleCloseModalVideo}
                videoDetails={videoDetails}
              />
            )}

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
      <FeatureModal
        isFeatured={videoDetails?.is_featured}
        videoDetails={videoDetails}
        isOpen={isModalOpenFeature}
        onClose={onCloseFeature}
      />
      <PromoteVideoModal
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
