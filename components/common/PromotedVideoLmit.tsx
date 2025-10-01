import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Crown from "../../public/images/crown.svg";
import LoginAsPopup from "../model/LoginAsPopup";
import { useState } from "react";
import { CircleAlert, Info } from "lucide-react";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

interface MembershipModalProps {
  open?: any;
  videoDetails?: any;
  onClose?: any;
}

export default function PromotedVideoLimit({
  open,
  onClose,
  videoDetails,
}: MembershipModalProps) {
  const [loading, setLoading] = useState<boolean>(false);
  const router = useRouter();

  const onConfirm = async () => {
    setLoading(true);
    const response = await Api.videoPromotePurchase(videoDetails.id);
    if (response.status) {
      localStorage.setItem("clientKey", response.data.client_secret);
      router.push(
        `/payments/channel/${videoDetails.title}=${"25"}/${
          videoDetails.id
        }?promoted_Id=${videoDetails.channel_id}`
      );
      //@ts-ignore
      setLoading(false);
    } else {
      toast.error(response.data?.response?.data?.message);
    }
    onClose();
  };
  if (!open) return null;
  return open ? (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:!max-w-[205px] min-w-[500px] gap-6 p-6">
          <DialogHeader>
            <div className="flex flex-row w-full justify-center mb-4 mt-2">
              <CircleAlert className="text-[#ea384c] !w-[70px] !h-[70px] !text-[50px]" />
            </div>
            <DialogTitle className="text-[30px] font-semibold text-[#111827] flex flex-row w-full justify-center">
              Highlight video Limit Reached
            </DialogTitle>
            <DialogDescription className="text-[15px] font-medium text-[#4B5563] flex flex-row w-full justify-center items-center text-center mb-4">
              You’ve reached the maximum number of highlighted videos allowed
              under your current plan.
            </DialogDescription>
            <DialogDescription className="text-[14px] font-medium text-[#4B5563] flex flex-row w-full justify-center items-center text-center">
              <div className="border border-gray-400 flex flex-row gap-2 p-1 rounded-xl justify-center items-center">
                <Info className="text-[#ea384c] w-[15px]" /> To highlight this
                video, you need to pay $25.
              </div>
            </DialogDescription>
          </DialogHeader>

          <div className="flex w-full flex-row justify-end gap-4 items-end">
            <Button
              type="button"
              variant={"outline"}
              disabled={loading}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button
              className="w-[150px] text-[15px] font-semibold"
              onClick={onConfirm}
              disabled={loading}
              // variant="outline"
            >
              Pay & Highlight
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  ) : (
    <></>
  );
}
