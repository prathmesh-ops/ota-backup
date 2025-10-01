/* eslint-disable */
import { useState, useCallback, useEffect } from "react";
import { Upload, Play, X } from "lucide-react";
import { Button } from "../ui/button";
import { toast } from "react-toastify";

export const FileUpload = ({
  setVideoFileData,
  titleInfo,
  setVideoUpload,
  videoFileData,
  setVideoFileInfo,
  setDuration,
}: any) => {
  const [isDragging, setIsDragging] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string>("");
  const [file, setFile] = useState<any>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  useEffect(() => {
    setFile(videoFileData);
  }, [videoFileData]);

  const extractVideoDuration = (file: File) => {
    const video = document.createElement("video");
    const objectUrl = URL.createObjectURL(file);
    video.preload = "metadata";
    video.src = objectUrl;

    video.onloadedmetadata = () => {
      setDuration&& setDuration(video.duration);
      
      URL.revokeObjectURL(objectUrl); // Free memory
    };
  };

  const handleFileProcessing = (file: File) => {
    if (!file.type.startsWith("video/")) {
      toast.error("Invalid file type. Please upload a video.");
      return;
    }

    setFile(file);
    const objectUrl = URL.createObjectURL(file);
    setVideoUrl(objectUrl);
    setVideoFileData(file);
    setVideoFileInfo(file);
    extractVideoDuration(file);
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      if (!titleInfo) {
        toast.error("Please enter the title of the video.");
        return;
      }

      const file = e.dataTransfer.files[0];
      if (file) {
        handleFileProcessing(file);
      }
    },
    [titleInfo, setVideoFileData, setVideoFileInfo]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (!titleInfo) {
      toast.error("Please enter the title of the video.");
      return;
    }

    const file = e.target.files?.[0];
    if (file) {
      handleFileProcessing(file);
    }
  };

  return (
    <>
      {!file && (
        <div className="w-full max-w-3xl mx-auto">
          <label
            htmlFor="thumbnail-upload-video"
            className={`border rounded-[8px] p-8 transition-all duration-200 ease-in-out
              hover:border-primary-default hover:bg-primary-default/5
              ${isDragging ? "border-primary-default bg-primary-default/5" : "border-[#CFD8DC] bg-[#F9FAFB]"}
              flex flex-col items-center justify-center gap-1 cursor-pointer`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <Upload className="mx-auto w-10 h-10 mt-2 text-gray-400" />
            <div className="mt-2 text-sm text-gray-600">
              <span className="font-semibold text-gray-500">
                Drag and Drop or <span className="underline">Browse</span>
              </span>
            </div>
            <input
              id="thumbnail-upload-video"
              type="file"
              className="hidden"
              accept="video/*"
              onChange={handleFileSelect}
            />
          </label>
        </div>
      )}
      {file && (
        <div className="w-full max-w-3xl mx-auto mt-1">
          <div className="aspect-video rounded-xl overflow-hidden bg-black">
            <video
              src={videoUrl || URL.createObjectURL(file)}
              controls
              className="w-full h-full object-contain"
            >
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="flex flex-row justify-between items-center mt-3">
            <div className="flex flex-row items-center gap-2 inter font-semibold">
              <Button
                type="button"
                variant="destructive"
                size="icon"
                className="top-2 right-2 !w-2 !px-3 !rounded-full !h-6"
              >
                <Play className="h-1.5 w-1.5" />
              </Button>
              <div className=" line-clamp-1 text-ellipsis text-wrap break-words w-[400px]"> {titleInfo}</div>.mp4
            </div>
            <Button
              type="button"
              variant="destructive"
              size="icon"
              className="top-2 right-2 !w-2 !px-2 !rounded-full !h-4 bg-gray-500"
              onClick={() => {
                setFile(null);
                setVideoUrl("");
                setVideoFileData(null);
                setDuration(null);
              }}
            >
              <X className="h-2 w-2" />
            </Button>
          </div>
        </div>
      )}
    </>
  );
};
