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
import { CircleAlert } from "lucide-react";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

interface MembershipModalProps {
  open?: any;
  onOpenChange?: any;
  title?: any;
  subText?: any;
  channel_id?:any;
  onConfirm?:any;
}

export default function UploadVideoMinutesLimit({
  open,
  onOpenChange,
  subText,
  title,
  channel_id,
  onConfirm
}: MembershipModalProps) {
      const router = useRouter();
    
    
  if (!open) return null;
  return open ? (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:!max-w-[105px] min-w-[400px] gap-6 p-6">
          <DialogHeader>
            <div className="flex flex-row w-full justify-center mb-4 mt-2">
              <CircleAlert className="text-[#ea384c] !w-[70px] !h-[70px] !text-[50px]" />
            </div>
            <DialogTitle className="text-[30px] font-semibold text-[#111827] flex flex-row w-full justify-center">
              {title}
            </DialogTitle>
            <DialogDescription className="text-[15px] font-medium text-[#4B5563] flex flex-row w-full justify-center items-center text-center">
              {subText}
            </DialogDescription>
          </DialogHeader>

          <div className="flex w-full flex-row gap-6 justify-end items-end">
            <Button
              className="w-full text-[15px] font-semibold"
              onClick={onOpenChange}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              className="w-full text-[15px] font-semibold"
              onClick={onConfirm}
              // variant="outline"
            >
              Pay
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  ) : (
    <></>
  );
}
