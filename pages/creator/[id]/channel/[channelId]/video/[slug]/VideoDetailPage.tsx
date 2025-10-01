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
import { MembershipModal } from "@/components/channel/BuyMembership";
import { toast } from "react-toastify";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import DynamicHTML from "@/components/channel/dynamicHtml";
import VideoPlayerDetails from "@/components/common/VideoPlayerDetails";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import DocumentsList from "@/pages/channel/[id]/video/[slug]/documentsList";
import { formatText, extractIdFromSlug, slugify } from "@/utils/text_utils";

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
  const [channel, setChannel] = useState(null);
  const [isDialogOpenMembershipChannel, setIsDialogOpenMembershipChannel] =
    useState(false);
  const router = useRouter();
  const [freePage, setFreePage] = useState(1);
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
  } = useAccessTypeVideos({ access_type: "free", page: freePage, limit });
  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      if (
        account_type === ACCOUNT_TYPE?.CREATOR ||
        account_type === ACCOUNT_TYPE?.WATCHER
      ) {
        const response = await Api.getPublicVideoDetailsByIdPrivate(
          extractIdFromSlug(query?.slug)
        );
        setVideoDetails(response.data);
        setLoading(false);
      } else {
        const response = await Api.getPublicVideoDetailsById(extractIdFromSlug(query?.slug));
        setVideoDetails(response.data);
        setLoading(false);
      }
    };
    if (query?.slug) {
      fetchData();
    }
  }, [query?.slug, refreshChannel, account_type]);
  const onConfirmChannel = async () => {
    const response = await Api.channelSubscription(videoDetails.channel_id);
    if (response.status) {
      localStorage.setItem("clientKey", response.data.client_secret);
      router.push(
        `/payments/channel/${videoDetails.channel_name}=${channel.membership_fee}/${videoDetails.channel_id}?channel_id=${slugify(videoDetails.channel_name,videoDetails.channel_id)}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsDialogOpenMembershipChannel(!isDialogOpenMembershipChannel);
  };
  const onConfirm = async () => {
    const payload = {
      video_id: videoDetails.id,
    };
    const response = await Api.VideoSubscription({ payload });
    // setClientSecret(response.data.client_secret);
    localStorage.setItem("clientKey", response.data.client_secret);
    const params = {};
    router.push(
      `/payments/video/${videoDetails.title}=${videoDetails?.price}/${videoDetails.id}?channel_id=${slugify(videoDetails.channel_name,videoDetails.channel_id)}&video_id=${slugify(videoDetails.title,videoDetails.id)}`
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  const unique_url = `https://dev-app.ontrackagent.com/video/${videoDetails?.slug}`;
  const fetchChannelDataCreator = async () => {
    try {
      const response = await Api.getChannelDetailsByIdForCreator(
        videoDetails.channel_id
      );
      if (response.status == true) {
        setChannel(response.data);
        setLoading(false);
      }
    } catch (error) {

    }
  };
  useEffect(() => {
    fetchChannelDataCreator();
    if (
      videoDetails?.access_type === "membership" &&
      !account_type &&
      !videoDetails?.is_purchased
    ) {
      setShowAuthModal(true);
    } else if (
      account_type &&
      videoDetails?.access_type === "exclusive" &&
      !videoDetails?.is_purchased
    ) {
      setIsDialogOpenMembership(true);
    }
  }, [videoDetails, account_type]);
  useEffect(() => {
    if (
      account_type &&
      videoDetails?.access_type === "membership" &&
      !channel?.is_purchased
    ) {
      setIsDialogOpenMembershipChannel(true);
    } else {
      setIsDialogOpenMembershipChannel(false);
    }
  }, [channel, account_type, videoDetails]);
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
                <div className="w-full px-4 border-b border-[#E5E7EB]">
                  <TabsList className="grid grid-cols-3 w-fit h-fit gap-3 pb-0">
                    <TabsTrigger
                      value="account"
                      className="text-sm font-medium pb-2"
                    >
                      <div>Description</div>
                    </TabsTrigger>
                    <TabsTrigger
                      value="documents"
                      className="text-sm font-medium pb-2"
                    >
                      Downloads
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
                <TabsContent value="documents">
                  <DocumentsList videoDetails={videoDetails} />
                </TabsContent>
              </Tabs>
            </div>
            <div className="border-l border-gray-200">
              <div className="w-[400px]">
                <h1 className="text-[18px] font-medium p-4">
                  Upcoming Videos in Playlist
                </h1>

                <ScrollArea className=" border bg-card">
                  <div className="divide-y">
                    {freeVideos
                      .filter((video: any) => video.id !== extractIdFromSlug(query?.slug)) // Exclude current video
                      .map((video: any, index: any) => (
                        <HorizontalVideoCard key={video.id} video={video} />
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
      <MembershipModal
        openBuyMembership={isDialogOpenMembershipChannel}
        onOpenChange={async () => {
          await router.push(
            {
              pathname: `/channel/${slugify(videoDetails.channel_name,videoDetails.channel_id)}`,
              query: {
                channel_id: videoDetails.channel_id,
                channel_name: videoDetails.channel_name,
              },
            },
            `/channel/${slugify(videoDetails.channel_name,videoDetails.channel_id)}`,
            { shallow: true }
          );
          setIsDialogOpenMembershipChannel(!isDialogOpenMembershipChannel);
        }}
        onConfirm={onConfirmChannel}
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
        open={showModal}
      />
    </div>
  );
};

export default VideoDetailsDisc;
