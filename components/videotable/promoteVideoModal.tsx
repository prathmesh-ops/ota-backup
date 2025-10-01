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
  setIsModalOpenPromoteLimit?: any;
}

const PromoteVideoModal = ({
  isOpen,
  onClose,
  videoDetails,
  setIsModalOpenPromoteLimit,
}: PublishModalProps) => {
  const router = useRouter();
  const { id } = router.query;
  const { setRefreshChannel, channelDetail } = useGlobal();
  const [loading, setLoading] = useState<boolean>(false);
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const isPromoted = userData?.package?.features.filter(
    (item: any) => item.feature_key === "promote_video"
  )?.[0]?.feature_value;
  const isPromotedCount = userData?.package?.features.filter(
    (item: any) => item.feature_key === "promote_video_limit"
  )?.[0]?.feature_value;

  const unPublishChange = async () => {
    setLoading(true);
    const response = await Api.videoPromotePurchase(videoDetails.id);
    if (response?.status) {
      if (response?.data?.client_secret) {
        // localStorage.setItem("clientKey", response.data.client_secret);

        setIsModalOpenPromoteLimit(true);
        //@ts-ignore
        setLoading(false);
      } else {
        toast.success("Video highlighted successfully!");
        //@ts-ignore
        setRefreshChannel((pre) => !pre);
        setLoading(false);
      }
    } else {
      toast.error("This feature is not allowed for the purchased plan.");
      setLoading(false);
    }
    onClose();
  };
  return isOpen ? (
    <div>
      <div className="fixed inset-0 i  flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto  ">
        {loading ? (
          <Loader />
        ) : (
          <div
            className={`w-[390px]  overflow-y-auto absolute  bg-white rounded-xl`}
          >
            <div>
              <button
                onClick={onClose}
                className="absolute right-4 top-4 hover:opacity-70 transition-opacity"
              >
                <X className="lucide lucide-x h-6 w-6 text-[#9CA3AF]" />
              </button>
              <div className="space-y-4 flex flex-col justify-center items-center mt-8 mb-3">
                <Image
                  src={videoDetails.playbackInfo.playback_id
                    ? 
                        !videoDetails.playbackInfo.is_drm
                          ? `https://image.mux.com/${videoDetails.playbackInfo.playback_id}/animated.gif`
                          : `https://image.mux.com/${videoDetails.playbackInfo.playback_id}/animated.gif?token=${videoDetails.playbackInfo.gif_token}`
                    : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"}
                  className="w-[120px] h-[78px] object-cover rounded-xl"
                  width={100} // Match the width specified in the class name
                  height={100} // Specify the height of the image
                  alt="video_title"
                />
                <div className="text-[14px] font-semibold text-center px-6 line-clamp-2 text-ellipsis text-[#202020] capitalize">
                  {videoDetails?.title}
                </div>
                <p className="text-2xl text-[#111827] text-center px-6 font-semibold">
                  Do you want to highlight this video?
                </p>
                <p className="text-[14px] text-[#6B7280] px-8 text-center">
                  Once highlighted, this video will be prominently displayed for
                  a month, making it more visible to viewers.
                </p>
              </div>
              <div className="p-4 flex flex-row justify-center items-center mb-4">
                <Button
                  className={`w-[350px] bg-[#D71E3A] hover:[#D71E3A]  !h-[38px] text-white`}
                  onClick={unPublishChange}
                >
                  Set as Highlighted Video
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  ) : (
    <></>
  );
};

export default PromoteVideoModal;
