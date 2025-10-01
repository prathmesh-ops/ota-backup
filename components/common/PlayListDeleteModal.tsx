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
    playListDetails: any;
    setRefreshPlayList?:any;
  }
  
  const PlayListDeleteModal = ({
    isOpen,
    onClose,
    playListDetails,
    setRefreshPlayList
  }: PublishModalProps) => {
    const router = useRouter();
    const [loading, setLoading] = useState<boolean>(false);
  
    const unPublishChange = async () => {
      setLoading(true);
      const response = await Api.deletePlayList(Number(playListDetails.series_id));
      if (response.status) {
        toast.success("Playlist deleted successfully!!");
        setRefreshPlayList()
      } else {
        toast.error(response.data?.response?.data?.message);
      }
      onClose();
      setLoading(false);

    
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
                  src={playListDetails?.creator_profile_picture}
                  alt="Thumbnail"
                  className="w-[120px] h-[78px] object-cover rounded-xl"
                  width={100} // Match the width specified in the class name
                  height={100} // Match the height specified in the class name
                />
                <div className="text-base font-semibold text-center text-[#202020] capitalize">
                  {playListDetails?.series_name}
                </div>
                <p className="text-2xl text-[#111827] text-center px-6 font-semibold">
                  Do you want to delete this
                  playlist?
                </p>
              </div>
              <div className="py-4 px-8 flex flex-row justify-center items-center mb-4">
                <Button
                  className="w-full text-[15px] text-white py-4"
                  onClick={unPublishChange}
                >
                  Delete Now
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
  
  export default PlayListDeleteModal;
  