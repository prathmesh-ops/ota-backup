import { Button } from "@/components/ui/button";
import { Play, X } from "lucide-react";
import React from "react";

const VideoPlayer = ({ uploadedVideoId, setUploadedVideoId,videoFile,titleInfo,setVideoFileData,setVideoFile }: any) => {
  return (
    <div>
      {uploadedVideoId && (
        <div className="mt-4">
          <div className="mt-2 aspect-video relative">
            <div className="rounded-lg">
              <video controls width="600" className="rounded-lg">
                <source
                  src={videoFile}
                  type="video/mp4"
                />
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
          <div className="flex flex-row justify-between items-center mt-3">
            <div className="flex flex-row items-center gap-2 inter font-semibold">
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className=" top-2 right-2 !w-2 !px-3 !rounded-full !h-6"
                onClick={() => {
                  setUploadedVideoId(false);
                  // setThumbnailPreview("");
                }}
              >
                <Play className="h-1.5 w-1.5" />
              </Button>
              <div className="flex line-clamp-1 text-ellipsis w-[200px]">{titleInfo}.mp4</div>
            </div>{" "}
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className=" top-2 right-2 !w-2 !px-2 !rounded-full !h-4 bg-gray-500"
              onClick={() => {
                setUploadedVideoId(false);
                setVideoFileData(null);
                setVideoFile(null)
                // setThumbnailPreview("");
              }}
            >
              <X className="h-2 w-2" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default VideoPlayer;
