//@ts-nocheck
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { withPrivate } from "@/utils/routeProtect";
import Api from "@/services/ApiServices";
import { useParams } from "next/navigation";
import CourseHeader from "./courseHeader";
import { useGlobal } from "@/context/gloabl-context";
import Comments from "./comments";
import Loader from "@/components/common/Loader";
import VideoDetailLoader from "@/components/skelton_loader/VideoDetailLoader";
import { VideoPurchaseModal } from "@/components/channel/BuyVideo";
import { SocialShare } from "@/components/social_share/SocialLink";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import HorizontalVideoCard from "@/components/cards-layout/HorizontalVideoCard";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import DynamicHTML from "@/components/channel/dynamicHtml";
import VideoPlayerDetails from "@/components/common/VideoPlayerDetails";
import HorizontalPlayListVideoCard from "@/components/cards-layout/HorizontalPlayListVideoCard";
import { formatText, extractIdFromSlug, slugify } from "@/utils/text_utils";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

const SAMPLE_COMMENTS = [
  {
    id: 1,
    author: "John Smith",
    content:
      "This was incredibly helpful! The economic insights really helped me understand the market better.",
    timestamp: "2 days ago",
  },
  {
    id: 2,
    author: "Sarah Johnson",
    content:
      "Great explanation of the current market trends. Looking forward to more updates!",
    timestamp: "1 day ago",
  },
  {
    id: 3,
    author: "Michael Brown",
    content:
      "The Q4 predictions were spot on. This really helps with planning our strategy.",
    timestamp: "5 hours ago",
  },
];
const VideoDetailsDisc = ({
  handleOpenModal,
  handleCloseModal,
  videoId,
  videoList,
  seriesDetails,
}: ChannelDetailProps) => {
  const query = useParams();
  const [videoIdData, setVideoIdData] = useState<any>("");
  const [videoDetails, setVideoDetails] = useState<any>({});
  const { refreshChannel } = useGlobal();
  const [loading, setLoading] = useState<boolean>(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [channelId, setChannelId] = useState<any>(null);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [freePage, setFreePage] = useState(1);
  const [seriesInfo, setSeriesInfo] = useState<any>({});
  const router = useRouter();
  // const {id,channelId,playLisId}=router.query;

  const limit = 10;
  const account_type =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";

  const handleShare = (e) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };
  const {
    videos: freeVideos,
    loading: loadingFree,
    error: errorFree,
    total: totalFree,
    refetch: refetchFreeVideos,
  } = useAccessTypeVideos({ access_type: "free", page: freePage, limit });
  useEffect(() => {
    setSeriesInfo(seriesDetails);
    setLoading(true);
    const fetchData = async () => {
      if (account_type === ACCOUNT_TYPE?.CREATOR || account_type === ACCOUNT_TYPE?.WATCHER) {
      const response = await Api.getPublicVideoDetailsByIdPrivate(
        extractIdFromSlug(videoId)
      );
      if(response.status){

        setVideoDetails(response.data);
        setLoading(false);
      }
      } else {
        const response = await Api.getPublicVideoDetailsById(
          extractIdFromSlug(videoId)
        );
        if(response.status){
  
          setVideoDetails(response.data);
          setLoading(false);
        }
      }
    };
    if (videoId) {
      fetchData();
    }
  }, [videoId]);
  const onConfirm = async () => {
    const payload = {
      video_id: videoDetails.id,
    };
    const response = await Api.VideoSubscription({ payload });
    // setClientSecret(response.data.client_secret);
    localStorage.setItem("clientKey", response.data.client_secret);
    const params = {};
    router.push(
      `/payments/video/${videoDetails.title}=${videoDetails?.price}/${
        slugify(videoDetails.title,videoDetails?.id)
      }?channel_id=${slugify(videoDetails.channel_name,videoDetails?.channel_id)}&video_id=${slugify(videoDetails.title,videoDetails?.id)}`
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/video/${videoDetails?.slug}`;
  useEffect(() => {
    if(videoDetails &&
          videoDetails.channel_id &&
          account_type === ACCOUNT_TYPE.CREATOR){
      refetchFreeVideos({
        channel_id: Number(videoDetails.channel_id),
        access_type: "free",
      });
    }
    if (
      videoDetails?.access_type === "membership" &&
      !account_type &&
      !videoDetails?.is_purchased
    ) {
      setShowAuthModal(true);
    }
  }, [videoDetails.access_type]);
  const handleClick = (channel) => {
    router.push(
      {
        pathname: `/channel/${slugify(
          channel?.channels_name,channel?.channel_id
        )}/playlist/${slugify(
          seriesInfo?.series_info?.series_name,seriesInfo?.series_info?.series__id
        )}?video_id=${slugify(channel.title,channel?.id)}`,
        query: {
          channel_id: channel?.channel_id,
          channel_name: seriesInfo?.series_info?.channels_name,
          series_id: seriesInfo?.series_info?.series__id,
          series_name: seriesInfo?.series_info?.series_name,
        },
      },
      `/channel/${slugify(
          channel?.channels_name,channel?.channel_id
        )}/playlist/${slugify(
          seriesInfo?.series_info?.series_name,seriesInfo?.series_info?.series__id
        )}?video_id=${slugify(channel.title,channel?.id)}`,
      { shallow: true }
    );
  };

  return loading ? (
    <VideoDetailLoader />
  ) : (
    <div>
      <div className="container my-4">
        <CourseHeader
          title={videoDetails.title}
          duration={videoDetails.duration}
          views={videoDetails.views}
          rating={4.6}
          totalRatings={1123}
          videoDetails={videoDetails}
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
          account_type={account_type}
          onOpenChange={() => {
            if (account_type) {
              setIsDialogOpenMembership(!isDialogOpenMembership);
            } else {
              setShowAuthModal(true);
            }
          }}
          handleShare={handleShare}
        />
      </div>
      <div className="bg-white rounded-[8px] overflow-hidden w-full">
        <div className="container w-full space-y-8">
          <div className="flex flex-row relative">
            <div className="w-full  p-7">
              <VideoPlayerDetails
                videoId={videoDetails?.mux_playback_id}
                poster={videoDetails.mux_gif_url}
                videoDetails={videoDetails}
                onOpenChange={() => {
                  if (account_type) {
                    setIsDialogOpenMembership(!isDialogOpenMembership);
                  } else {
                    setShowAuthModal(true);
                  }
                }}
              />

              <Tabs defaultValue="account" className="relative">
                <div className="w-full border-b border-[#E5E7EB]">
                  <TabsList className="grid grid-cols-3 w-fit h-fit gap-3 pb-0">
                    <TabsTrigger
                      value="account"
                      className="text-sm font-medium pb-2"
                    >
                      <div>Description</div>
                    </TabsTrigger>
                    <TabsTrigger
                      value="about"
                      className="text-sm font-medium pb-2"
                    >
                      Comments
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="account">
                  <p className="text-sm font-normal mt-2 text-[#666666]">
                    <DynamicHTML htmlContent={videoDetails?.description} />
                  </p>
                </TabsContent>
                <TabsContent value="about">
                  <Comments
                    comments={""}
                    videoDetails={videoDetails}
                    id={query?.slug}
                  />
                </TabsContent>
              </Tabs>
            </div>
            <div className="border-l border-gray-200">
              <div className="w-[400px]">
                <h1 className="text-[16px] flex flex-row justify-between font-medium p-4">
                  <div> {seriesInfo?.series_info?.series_name} </div>
                  <div className="text-gray-400 text-[12px] flex items-end">
                    {
                      videoList?.filter(
                        (video: any) => video.video_id === extractIdFromSlug(videoId)
                      )?.[0]?.order
                    }{" "}
                    / {videoList?.length}
                  </div>
                </h1>

                <ScrollArea className=" border bg-card">
                  <div className="divide-y">
                    {videoList
                      ?.filter(
                        (video: any) => video.video_id !== extractIdFromSlug(videoId)
                      ) // Exclude current video
                      ?.sort((a, b) => a.order - b.order)
                      .map((video: any, index: any) => (
                        <HorizontalPlayListVideoCard
                          key={video.id}
                          video={video}
                          handleClick={handleClick}
                        />
                      ))}
                  </div>
                </ScrollArea>
              </div>
            </div>
          </div>
        </div>
      </div>
      <VideoPurchaseModal
        openBuyMembership={isDialogOpenMembership}
        onOpenChange={() => {
          setIsDialogOpenMembership(!isDialogOpenMembership);
        }}
        onConfirm={() => onConfirm()}
      />

      {isShareOpen && (
        <SocialShare
          id={videoDetails?.slug}
          url={unique_url}
          title={videoDetails?.title}
          imageUrl={videoDetails?.mux_thumbnail_url}
          onClose={() => setIsShareOpen(false)}
          type="video"
        />
      )}
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setType={setType}
        setShowModal={setShowModal}
        showCross={
          (account_type === undefined || account_type === "") &&
          videoDetails?.access_type === "membership"
            ? false
            : true
        }
        modal={
          !account_type && videoDetails?.access_type === "membership"
            ? true
            : false
        }
      />

      <LoginAsPopup
        closeIcon={() => setShowModal(false)}
        method={type}
        open={showModal}
        showCross={
          (account_type === undefined || account_type === "") &&
          videoDetails?.access_type === "membership"
            ? false
            : true
        }
        modal={
          !account_type && videoDetails?.access_type === "membership"
            ? false
            : true
        }
      />
    </div>
  );
};

export default VideoDetailsDisc;
