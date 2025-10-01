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
import { toast } from "react-toastify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import HorizontalVideoCard from "@/components/cards-layout/HorizontalVideoCard";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MembershipModal } from "@/components/channel/BuyMembership";
import DynamicHTML from "@/components/channel/dynamicHtml";
import VideoPlayerDetails from "@/components/common/VideoPlayerDetails";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import DocumentsList from "./documentsList";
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
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [channelId, setChannelId] = useState<any>(null);
  const [freePage, setFreePage] = useState(1);
  const [isDialogOpenMembershipChannel, setIsDialogOpenMembershipChannel] =
    useState(false);
  const [channelDetail, setChannelDetail] = useState(null);
  const router = useRouter();
  const limit = 10;
  const account_type =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const {
    videos: freeVideos,
    loading: loadingFree,
    error: errorFree,
    total: totalFree,
    refetch: refetchFreeVideos,
  } = useAccessTypeVideos({
    access_type: "free",
    page: freePage,
    limit,
  });
  const fetchChannelDataCreator = async () => {
    try {
      const response = await Api.getChannelDetailsByIdForCreator(
        Number(videoDetails?.channel_id)
      );
      if (response.status == true) {
        setChannelDetail(response.data);
        setLoading(false);
      }
    } catch (error) {}
  };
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
        const response = await Api.getPublicVideoDetailsById(
          extractIdFromSlug(query?.slug)
        );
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
        `/payments/channel/${videoDetails.channel_name}=${
          channelDetail.membership_fee
        }/${videoDetails.channel_id}?channel_id=${slugify(
          videoDetails.channel_name,
          videoDetails?.channel_id
        )}`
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
    if (response.status) {
      localStorage.setItem("clientKey", response.data.client_secret);
      const params = {};
      router.push(
        `/payments/video/${videoDetails.title}=${videoDetails?.price}/${
          videoDetails.id
        }?channel_id=${slugify(
          videoDetails.channel_name,
          videoDetails?.channel_id
        )}&video_id=${slugify(videoDetails.title, videoDetails?.id)}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  const handleShare = (e) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/video/${query?.slug}`; // Replace with your actual URL
  useEffect(() => {
    if (
      videoDetails &&
      videoDetails.channel_id &&
      account_type === ACCOUNT_TYPE.CREATOR
    ) {
      fetchChannelDataCreator();

      // Only refetch if we have a valid channel_id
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
      } else if (
        account_type &&
        videoDetails?.access_type === "exclusive" &&
        !videoDetails?.is_purchased
      ) {
        setIsDialogOpenMembership(true);
      }
  }, [videoDetails, account_type, router.pathname]);
  useEffect(() => {
    if (
      account_type &&
      videoDetails?.access_type === "membership" &&
      !channelDetail?.is_purchased &&
      channelDetail?.creator_id !== userData.id
    ) {
      setIsDialogOpenMembershipChannel(true);
    } else {
      setIsDialogOpenMembershipChannel(false);
    }
  }, [channelDetail, videoDetails, account_type, router.pathname, loading]);
  return loading ? (
    <VideoDetailLoader />
  ) : (
    <div>
      <div className="my-4">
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
          id={videoDetails.id}
          videoCreatorId={videoDetails?.video_creator_id}
          price={videoDetails?.price}
          channelId={videoDetails.channel_id}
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
        <div className=" w-full space-y-8">
          <div className="flex md:flex-row flex-col relative">
            <div className="w-full  p-7">
              <VideoPlayerDetails
                videoId={videoDetails?.mux_playback_id}
                poster={videoDetails.mux_gif_url}
                onOpenChange={() => {
                  if (account_type) {
                    setIsDialogOpenMembership(!isDialogOpenMembership);
                  } else {
                    setShowAuthModal(true);
                  }
                }}
                videoDetails={videoDetails}
              />
              <Tabs defaultValue="account" className="relative">
                <div className="w-full px-0 border-b border-[#E5E7EB]">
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
              <div className="md:w-[400px] w-full">
                <h1 className="text-[18px] font-medium p-4">
                  Upcoming Videos in Playlist
                </h1>

                <ScrollArea className=" border-t  bg-card">
                  <div className="divide-y">
                    {freeVideos
                      ?.filter(
                        (video: any) =>
                          video.id !== extractIdFromSlug(query?.slug)
                      ) // Exclude current video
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
        onConfirm={onConfirm}
      />
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setShowModal={setShowModal}
        setType={setType}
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
      <MembershipModal
        openBuyMembership={isDialogOpenMembershipChannel}
        onOpenChange={async () => {
          await router.push(
            {
              pathname: `/channel/${slugify(
                videoDetails.channel_name,
                videoDetails?.channel_id
              )}`,
              query: {
                channel_id: videoDetails.channel_id,
                channel_name: videoDetails.channel_name,
              },
            },
            `/channel/${slugify(
              videoDetails.channel_name,
              videoDetails?.channel_id
            )}`,
            { shallow: true }
          );
          setIsDialogOpenMembershipChannel(!isDialogOpenMembershipChannel);
        }}
        onConfirm={onConfirmChannel}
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

      {isShareOpen && (
        <SocialShare
          id={videoDetails.id}
          url={unique_url}
          title={videoDetails.title}
          imageUrl={videoDetails?.mux_thumbnail_url}
          onClose={() => setIsShareOpen(false)}
          type="video" // Pass the type prop here
        />
      )}
    </div>
  );
};

export default VideoDetailsDisc;
