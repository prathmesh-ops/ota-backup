import Button from "@/components/Button";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { useGlobal } from "@/context/gloabl-context";
import MuxPlayer from "@mux/mux-player-react";
import { AlertCircle, Check } from "lucide-react";
import Image from "next/image";
import Script from "next/script";
import React, { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";

interface VideoPlayerProps {
  videoId: string;
}

const VideoPlayerDetails: React.FC<VideoPlayerProps> = ({
  videoId,
  poster,
  onOpenChange,
  videoDetails,
}: any) => {
  const { account_type } = useGlobal();
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const playerRef = useRef<any>(null);

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const tokens = videoDetails?.playbackInfo?.is_drm
    ? {
        playback: videoDetails?.playbackInfo?.playback_token,
        drm: videoDetails?.playbackInfo?.drm_token,
      }
    : {};

  // Handle player errors
  const handleError = (event: any) => {

    const errorDetail = event.detail;

    // Log the full error object for debugging


    // Set error message based on error type
    if (errorDetail?.message?.includes("not currently available")) {
      setPlayerError("The video is not yet ready. Please wait a moment and try again.");
    } else if (errorDetail?.code === "network_error") {
      setPlayerError("Network error. Please check your connection and try again.");
    } else if (errorDetail?.code === "media_error") {
      setPlayerError("Media error. The video may be corrupted or in an unsupported format.");
    } else {
      setPlayerError(errorDetail?.message || "An error occurred while playing the video.");
    }

    setIsLoading(false);
  };

  // Handle player loaded event
  const handleLoadedData = () => {
    setIsLoading(false);
    setPlayerError(null);
  };

  // Auto-retry for videos that might not be ready yet
  useEffect(() => {
    let retryTimeout: NodeJS.Timeout | null = null;

    // If we have an error about the video not being ready, set up an auto-retry
    if (playerError?.includes("not yet ready")) {

      retryTimeout = setTimeout(() => {

        setPlayerError(null);
        setIsLoading(true);

        // Force player to reload
        if (playerRef.current) {
          try {
            playerRef.current.load();
          } catch (err) {

          }
        }
      }, 5000); // Retry after 5 seconds
    }

    // Clean up timeout on unmount or when error changes
    return () => {
      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }
    };
  }, [playerError]);
    function hasAccessToVideo(videoDetails:any) {
      const isNotRestricted =
        videoDetails?.access_type !== "exclusive" &&
        videoDetails?.access_type !== "membership";

      const isPurchased =
        (videoDetails?.access_type === "exclusive" ||
          videoDetails?.access_type === "membership") &&
        videoDetails?.is_purchased;

      const isCreator = videoDetails?.video_creator_id === userData?.id;

      return isNotRestricted || isPurchased || isCreator;
    }

  return (
    <>

      {hasAccessToVideo(videoDetails) ? (
        <div className="video-container aspect-[16/9]">
          <div className=" w-full h-full rounded-[20px]">
            {playerError ? (
              <div className="w-full h-full rounded-[20px] shadow-sm border border-gray-100 flex flex-col items-center justify-center bg-gray-100">
                <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Video Error</h3>
                <p className="text-gray-600 text-center max-w-md px-4">{playerError}</p>
                <button
                  className="mt-4 px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                  onClick={() => {
                    setPlayerError(null);
                    setIsLoading(true);
                  }}
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="relative w-full h-full">
                {/* {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-100 bg-opacity-50 z-10 rounded-[20px]">
                    <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                  </div>
                )} */}
                <MuxPlayer
                  ref={playerRef}
                  className="w-full h-full rounded-[20px] shadow-sm border border-gray-100"
                  streamType="on-demand"
                  playbackId={videoDetails?.playbackInfo?.playback_id}
                  metadata={{
                    video_title: "Uploaded Video Preview",
                  }}
                  tokens={tokens}
                  poster={
                    videoDetails?.playbackInfo?.is_drm
                      ? `https://image.mux.com/${videoDetails?.playbackInfo?.playback_id}/animated.gif?token=${videoDetails?.playbackInfo?.gif_token}`
                      : `https://image.mux.com/${videoDetails?.playbackInfo?.playback_id}/animated.gif`
                  }
                  accentColor="#D71E3A"
                  // onError={handleError}
                  // onLoadedData={handleLoadedData}
                  // onPlaying={handleLoadedData}
                />
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="w-full relative cursor-pointer" onClick={onOpenChange}>
          <Image
            width={700}
            height={700}
            src={
              videoDetails.playbackInfo.playback_id
                ? !videoDetails.playbackInfo.is_drm
                  ? `https://image.mux.com/${videoDetails.playbackInfo.playback_id}/animated.gif`
                  : `https://image.mux.com/${videoDetails.playbackInfo.playback_id}/animated.gif?token=${videoDetails.playbackInfo.gif_token}`
                : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"
            }
            alt="Video Poster"
            loading="lazy"
            className="w-full h-full rounded-[20px] overflow-hidden shadow-sm border border-gray-100"
          />
          <div className="w-[90px] h-[90px] bg-black rounded-full opacity-90 hover:bg-primary-dark absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2 flex justify-center items-center cursor-pointer">
            <svg
              className="w-[45px] h-[45px] ml-1 mt-[2px]"
              width="32px"
              height="32px"
              viewBox="0 0 11 16"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M10.3226 6.2559C11.1822 6.96723 11.1822 8.28516 10.3226 8.99649L3.31284 14.7973C2.15326 15.7569 0.400226 14.9322 0.400226 13.4271L0.400226 1.82534C0.400226 0.320188 2.15326 -0.504554 3.31284 0.455046L10.3226 6.2559Z"
                fill="#ffffff"
              />
            </svg>
          </div>
        </div>
      )}
      {videoDetails?.access_type === "exclusive" &&
        videoDetails?.video_creator_id !== userData.id &&
        (account_type === "" || account_type === ACCOUNT_TYPE?.WATCHER) && (
          <p className="font-medium text-lg mt-2">
            {videoDetails.is_purchased ? (
              <div className="flex flex-row">
                <div className="flex flex-row gap-2 justify-center items-center text-[#2ab658]">
                  <div className="w-[22px] h-[22px] bg-[#1b9444] rounded-lg flex flex-row justify-center items-center">
                    <Check className=" text-black w-[18px] h-[18px]" />
                  </div>
                  <div className=" text-[18px] font-medium flex flex-row justify-center items-center">
                    Purchased for $
                    {videoDetails?.is_purchased
                      ? videoDetails?.purchased_amount
                      : videoDetails?.price?.toFixed(2) || "0.00"}{" "}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-row justify-between items-center">
                ${videoDetails?.price?.toFixed(2) || "0.00"}
                <Button
                  type="button"
                  className="!h-[36px] max-w-fit px-6"
                  onClick={onOpenChange}
                >
                  Buy Now
                </Button>
              </div>
            )}
          </p>
        )}
    </>
  );
};
export default VideoPlayerDetails;
