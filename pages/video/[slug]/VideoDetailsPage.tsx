//@ts-nocheck
import React, { useEffect, useState } from "react";
import Head from "next/head";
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
import { Button } from "@/components/ui/button";
import { Send } from "lucide-react";
import { SocialShare } from "@/components/social_share/SocialLink";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { toast } from "react-toastify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import HorizontalVideoCard from "@/components/cards-layout/HorizontalVideoCard";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import { MembershipModal } from "@/components/channel/BuyMembership";
import DynamicHTML from "@/components/channel/dynamicHtml";
import VideoPlayerDetails from "@/components/common/VideoPlayerDetails";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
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

const VideoDetailsPage = ({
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
  const router = useRouter();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [channelId, setChannelId] = useState<any>(null);
  const [freePage, setFreePage] = useState(1);
  const [channel, setChannel] = useState(null);
  const [isDialogOpenMembershipChannel, setIsDialogOpenMembershipChannel] =
    useState(false);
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
  } = useAccessTypeVideos({ access_type: "free", page: freePage, limit });
  const fetchChannelDataCreator = async () => {
    try {
      const response = await Api.getChannelDetailsByIdForCreator(
        Number(videoDetails?.channel_id)
      );
      if (response.status == true) {
        setChannel(response.data);
        setLoading(false);
      }
    } catch (error) {

    }
  };
  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      if (
        userData &&
        (account_type === ACCOUNT_TYPE?.CREATOR ||
          account_type === ACCOUNT_TYPE?.WATCHER)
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
      if (account_type === undefined) {
      }
    }
  }, [query?.slug, refreshChannel, account_type]);
  useEffect(() => {
    fetchChannelDataCreator();
    if (
      videoDetails?.access_type === "membership" &&
      !account_type &&
      !userData &&
      !videoDetails?.is_purchased
    ) {
      setShowAuthModal(true);
    } else if (
      account_type &&
      videoDetails?.access_type === "exclusive" &&
      userData &&
      !videoDetails?.is_purchased
    ) {
      setIsDialogOpenMembership(true);
    }
  }, [videoDetails, account_type]);
  useEffect(() => {
    if (
      account_type &&
      videoDetails?.access_type === "membership" &&
      userData &&
      !channel?.is_purchased
    ) {
      setIsDialogOpenMembershipChannel(true);
    } else {
      setIsDialogOpenMembershipChannel(false);
    }
  }, [channel, account_type, videoDetails]);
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
          videoDetails.channel_id
        )}&video_id=${slugify(videoDetails.title, videoDetails.id)}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  const onConfirmChannel = async () => {
    const response = await Api.channelSubscription(videoDetails.channel_id);
    if (response.status) {
      localStorage.setItem("clientKey", response.data.client_secret);
      router.push(
        `/payments/channel/${videoDetails.channel_name}=${
          channel.membership_fee
        }/${videoDetails.channel_id}?channel_id=${slugify(
          videoDetails.channel_name,
          videoDetails.channel_id
        )}`
      );
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    setIsDialogOpenMembershipChannel(!isDialogOpenMembershipChannel);
  };
  const handleShare = (e) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };

  useEffect(() => {
    if (
      videoDetails?.access_type === "membership" &&
      !account_type &&
      !userData &&
      !videoDetails?.is_purchased
    ) {
      setShowAuthModal(true);
    }
  }, [videoDetails, account_type]);
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/video/${query?.slug}`; // Replace with your actual URL
  const name = videoDetails?.title || "Video Title";
  const thumbnail_url =
    videoDetails?.thumbnail_url || "https://via.placeholder.com/100";

  return (
    <>
      {loading ? (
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
              <div className="flex md:flex-row flex-col relative">
                <div className="w-full md:p-7 p-4">
                  <VideoPlayerDetails
                    videoId={videoDetails?.playbackInfo?.playback_id}
                    poster={videoDetails.mux_gif_url}
                    videoDetails={videoDetails}
                    onOpenChange={() => {
                      if (account_type) {
                        if (
                          videoDetails?.access_type === "membership" &&
                          !videoDetails?.is_purchased
                        ) {
                          setTimeout(
                            () => setIsDialogOpenMembershipChannel(true),
                            0
                          );
                        } else {
                          setIsDialogOpenMembership(!isDialogOpenMembership);
                        }
                      } else {
                        setShowAuthModal(true);
                      }
                    }}
                  />
                  <Tabs defaultValue="account" className="relative">
                    <div className="w-full px-0 pt-3 border-b border-[#E5E7EB]">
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
                    <TabsContent value="documents">
                      <DocumentsList videoDetails={videoDetails} />
                    </TabsContent>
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
                  <div className="md:w-[400px] w-full">
                    <h1 className="text-[18px] font-medium p-4">
                      Upcoming Videos in Playlist
                    </h1>

                    <ScrollArea className=" border-t bg-card">
                      <div className="divide-y">
                        {freeVideos
                          .filter(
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
            onConfirm={() => onConfirm()}
          />
          <MembershipModal
            openBuyMembership={isDialogOpenMembershipChannel}
            onOpenChange={async () => {
              await router.push(
                {
                  pathname: `/channel/${slugify(
                    videoDetails.channel_name,
                    videoDetails.channel_id
                  )}`,
                  query: {
                    channel_id: videoDetails.channel_id,
                    channel_name: videoDetails.channel_name,
                  },
                },
                `/channel/${slugify(
                  videoDetails.channel_name,
                  videoDetails.channel_id
                )}`,
                { shallow: true }
              );
              setIsDialogOpenMembershipChannel(!isDialogOpenMembershipChannel);
            }}
            onConfirm={onConfirmChannel}
          />
          {isShareOpen && (
            <SocialShare
              id={query?.slug}
              url={unique_url}
              title={name}
              imageUrl={thumbnail_url}
              onClose={() => setIsShareOpen(false)}
              type="video" // Pass the type prop here
            />
          )}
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
      )}
    </>
  );
};

export default VideoDetailsPage;
