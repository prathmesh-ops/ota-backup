import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import TermsOfService from "./liveVideoCard";
import Footer from "@/components/common/Footer";
import LiveVideoCard from "./liveVideoCard";
import { slugify } from "@/utils/text_utils";
import { useRouter } from "next/router";
import { getAccountType } from "@/constants/utils/apiUtils";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import { ChannelSubScription } from "@/components/channel/ChannelSubscription";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import Api from "@/services/ApiServices";

const Terms = () => {
  const router = useRouter();
  const [channelId, setChannelId] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
 const [showModal, setShowModal] = useState(false);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [type, setType] = useState("");
  const [allVideo,setAllVideos]=useState([])

   const rowVideoClick = (video: any) => {
      const currentPath = router.asPath;
      const queryParams: any = {
        video_id: video?.id,
        video_name: video?.title,
      };
  
      router.push(
        {
          pathname: `/live-video-stream/${slugify(video.title,video.id)}`,
          query: queryParams,
        },
        `/live-video-stream/${slugify(video.title,video.id)}`,
        { shallow: true }
      );
    };
    const rowVideoClickMembership = (video: any) => {
      setChannelId(video);
      const currentPath = router.asPath;
      const queryParams: any = {
        video_id: video?.id,
        video_name: video?.title,
      };
  
      if (
        getAccountType() === "" ||
        (video?.privacy_type !== "public" && getAccountType()  === "")
      ) {
        setShowAuthModal(true);
        setCallbackUrl(`/video/${slugify(video.title,video.id)}`);
      } else if (getAccountType() !== "" && !video?.is_Channel_purchased) {
        setIsDialogOpenMembership(!isDialogOpenMembership);
      } else {
        router.push(
          {
            pathname: `/video/${slugify(video.title,video.id)}`,
            query: queryParams,
          },
          `/video/${slugify(video.title,video.id)}`,
          { shallow: true }
        );
      }
    };
    const rowChannelClick = (video: any) => {
      if (video?.privacy_type !== "public" && getAccountType() === "") {
        setShowAuthModal(true);
        setCallbackUrl(`/channel/${slugify(video.channel_name,video.channel_id)}`);
      } else {
        router.push(
          {
            pathname: `/channel/${slugify(video.channel_name,video.channel_id)}`,
            query: {
              channel_id: video.channel_id,
              channel_name: video.channel_name,
            },
          },
          `/channel/${slugify(video.channel_name,video.channel_id)}`,
          { shallow: true }
        );
      }
    };
  
    const rowCreatorClick = (e: React.MouseEvent, video: any) => {
      e.stopPropagation();
      router.push(
        {
          pathname: `/creator/${slugify(video.creator_name,video.video_creator_id)}`,
          query: {
            creator_id: video.video_creator_id,
            creator_name: video.creator_name,
          },
        },
        `/creator/${slugify(video.creator_name,video.video_creator_id)}`,
        { shallow: true }
      );
    };
  const onConfirm = async () => {
    await router.push(
      {
        pathname: `/channel/${slugify(channelId.channel_name,channelId.channel_id)}`,
        query: {
          channel_id: channelId.channel_id,
          channel_name: channelId.channel_name,
        },
      },
      `/channel/${slugify(channelId.channel_name,channelId.channel_id)}`,
      { shallow: true }
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  const getAllLiveStreams=async()=>{
    try{
      const response=await Api.getAllLiveStreams({
        page:1,
        limit:10
      })
      if(response.status){
        setAllVideos(response.data.liveStreams)
      }
    }catch(err){
      setAllVideos([])
    }
  }
  useEffect(() => {
    setMounted(true);
    getAllLiveStreams()
  }, []);
  if (!mounted) return null;
  return (
    <>
      <div className="pattern-bg flex-1">
        <div className="w-full max-w-[1500px] mx-auto p-4 sm:p-8 sm:pt-2 bg-transparent z-10  h-fit">
          <h1 className="text-2xl font-bold text-white relative pt-6">Live Videos</h1>
          <main className="h-full flex justify-center bg-transparent my-6">
            <div className="w-full p-4 sm:p-8 sm:pt-2 z-10 bg-white h-fit rounded-xl">
              <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 mt-4">
                {allVideo.map((video:any, index:any) => (
                  <LiveVideoCard
                    key={video.id}
                    video={video}
                    index={index}
                    isPrice={true}
                    onRowVideoClick={() =>
                        rowVideoClick(video)
                    }
                    onRowChannelClick={() => rowChannelClick(video)}
                    onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                  />
                ))}
              </div>
            </div>
          </main>
        </div>
      </div>
      <Footer />
        <ConfirmationPopup
              open={showAuthModal}
              onOpenChange={() => setShowAuthModal(false)}
              setShowModal={setShowModal}
              setType={setType}
              callbackUrl={callbackUrl}
            />
            <ChannelSubScription
              openBuyMembership={isDialogOpenMembership}
              onOpenChange={() => {
                setIsDialogOpenMembership(!isDialogOpenMembership);
              }}
              onConfirm={onConfirm}
            />
      
            <LoginAsPopup
              open={showModal}
              closeIcon={() => setShowModal(false)}
              method={type}
              callbackUrl={callbackUrl}
            />
    </>
  );
};

export default Terms;
