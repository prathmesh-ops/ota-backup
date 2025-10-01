import { Button } from "@/components/ui/button";
import MuxPlayer from "@mux/mux-player-react";
import { Play, X } from "lucide-react";
import React, { useRef, useState } from "react";

const MuxVideoPlayer = ({
  playbackid,
  removeId,
  titleInfo,
  postar,
  videoDetails,
  setVideoFileData,
  setUploadedVideoId,
}: any) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef(null);

  const togglePlayPause = () => {
    if (playerRef.current) {
      if (isPlaying) {
        //@ts-ignore
        playerRef.current.pause(); // Pause the video
      } else {
        //@ts-ignore
        playerRef.current.play(); // Play the video
      }
      setIsPlaying(!isPlaying);
    }
  };
  const tokens = videoDetails?.playbackInfo?.is_drm
  ? {
      playback: videoDetails?.playbackInfo?.playback_token,
      drm: videoDetails?.playbackInfo?.drm_token,
    }
  : {};
  return (
    <div>
      {playbackid && (
        <div className="mt-4">
          <div className="mt-2 aspect-video relative border border-[#CFD8DC] rounded-xl overflow-hidden">
            <MuxPlayer
              ref={playerRef}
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
              style={{ aspectRatio: 16 / 9 }}
              // style={{
              //   height: "450px", // Set a fixed height corresponding to 16:9 aspect ratio
              // }}
            ></MuxPlayer>
            {/* <button
        className="play-btn hover:!bg-[rgba(0, 0, 0, 0.6)"
        onClick={togglePlayPause}
        style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          padding: '15px 25px',
          fontSize: '16px',
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          color: 'white',
          border: 'none',
          borderRadius: '50%',
          cursor: 'pointer',
          opacity: 0.8,
        }}
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button> */}
          </div>
          <div className="flex flex-row justify-between items-center mt-3">
            <div className="flex flex-row items-center gap-2 inter font-semibold !cursor-default">
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className=" top-2 right-2 !w-2 !px-3 !rounded-full !h-6 !cursor-default"
                onClick={() => {
                  // setThumbnailPreview("");
                }}
              >
                <Play className="h-1.5 w-1.5" />
              </Button>
              <div className=" line-clamp-1 text-ellipsis w-[200px]">{titleInfo}</div>.mp4
            </div>{" "}
            {videoDetails.status === "draft" && (
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className=" top-2 right-2 !w-2 !px-2 !rounded-full !h-4 bg-gray-500"
                onClick={() => {
                  removeId("");
                  setVideoFileData(null);
                  // setUploadedVideoId(null)
                  // setThumbnailPreview("");
                }}
              >
                <X className="h-2 w-2" />
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MuxVideoPlayer;
