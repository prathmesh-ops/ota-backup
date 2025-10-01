/* eslint-disable */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import Api from "@/services/ApiServices";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import Image from "next/image";
import { useGlobal } from "@/context/gloabl-context";
import { useState } from "react";
import Loader from "../common/Loader";

interface PublishModalProps {
  isOpen: boolean;
  onClose: () => void;
  videoDetails: any;
  isPublished: boolean;
}

const PublishModal = ({
  isOpen,
  onClose,
  videoDetails,
  isPublished,
}: PublishModalProps) => {
  const router = useRouter();
  const { setRefreshChannel } = useGlobal();
  const [loading, setLoading] = useState<boolean>(false);

  const unPublishChange = async () => {
    setLoading(true);

    const formData = {
      status: isPublished ? "draft" : "published",
    };
    const updateResponse = await Api.updateVideoDetails(
      formData,
      videoDetails?.id,
      router.pathname.includes("/admin") ? videoDetails?.video_creator_id : null
    );
    if (updateResponse) {
      await Api.getVideoList({
        page: 1,
        limit: 10,
      });
      onClose();
      //@ts-ignore
      setRefreshChannel((pre) => !pre);
      setLoading(false);

      toast.success(
        `Video ${isPublished ? "unpublished" : "published"} successfully!!`
      );
    } else {
      setLoading(false);
      toast.error("Status change failed");
      throw new Error("Failed to update video status");
    }
  };
  return isOpen ? (
    <div>
      <div className="fixed inset-0 i  flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto">
        {loading ? (
          <Loader />
        ) : (
          <div className="max-w-[470px] w-full mt-[120px] overflow-y-auto absolute  bg-white rounded-xl">
            <button
              onClick={onClose}
              className="absolute right-4 top-3 hover:opacity-70 transition-opacity"
            >
              <X className="h-6 w-6 text-[#9CA3AF]" />
            </button>
            <div className="space-y-4 flex flex-col justify-center items-center mt-8 mb-3">
              <Image
                src={videoDetails.playbackInfo.playback_id
                  ? 
                      !videoDetails.playbackInfo.is_drm
                        ? `https://image.mux.com/${videoDetails.playbackInfo.playback_id}/animated.gif`
                        : `https://image.mux.com/${videoDetails.playbackInfo.playback_id}/animated.gif?token=${videoDetails.playbackInfo.gif_token}`
                  : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"}
                alt="Thumbnail"
                className="w-[120px] h-[78px] object-cover rounded-xl"
                width={100} // Match the width specified in the class name
                height={100} // Match the height specified in the class name
              />
              <div className="text-base font-semibold text-center line-clamp-2 text-ellipsis text-[#202020] capitalize px-6">
                {videoDetails?.title}
              </div>
              <p className="text-2xl text-[#111827] text-center px-6 font-semibold">
                Do you want to {isPublished ? "unpublish" : "publish"} this
                video?
              </p>
              <p className="text-[14px] text-[#6B7280] px-8 text-center">
              {isPublished ? 
              "Once unpublished, this video will no longer be visible or accessible to watchers on platform. You can publish it again anytime to make it available."
              : "This video will now be visible to watchers on the platform. Make sure all payment and access settings are properly configured."}
                </p>
            </div>
            <div className="py-4 px-8 flex flex-row justify-center items-center mb-4">
              <Button
                className="w-full text-[15px] text-white py-4"
                onClick={unPublishChange}
              >
                {isPublished ? "Unpublished" : "Publish"} Now
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  ) : (
    <></>
  );
};

export default PublishModal;
