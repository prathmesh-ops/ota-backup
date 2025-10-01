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
import { useState } from "react";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import { Cross, X } from "lucide-react";

interface MembershipModalProps {
  onSubscribeOta?: any;
  onOpenChange?: any;
  onClose?:any
}

export function SubscribeOta({
  onSubscribeOta,
  onOpenChange,
  onClose
}: MembershipModalProps) {
  return (
    <Dialog open={onSubscribeOta} onOpenChange={onClose}>
      <DialogContent className="sm:!max-w-[105px] min-w-[400px] gap-6 p-6">
        {/* <div className=" w-full flex flex-row justify-center">

          <Image
            alt="OnTrack Agent Logo"
            src="/images/ontrack_logo.png"
            width={200}
            height={42}
            className="object-contain max-w-[150px] h-auto cursor-pointer"
          />
        </div> */}
        <DialogHeader className="flx flex-col justify-center items-center">
          <div className="rounded-full bg-[#FFCD6921]  w-fit h-fit flex flex-row justify-center items-center">
            <Crown className="w-[95px] h-[95px] p-4" alt="crown" />
          </div>
          <DialogTitle className="text-[27px] font-semibold text-[#111827] flex flex-row w-full justify-center text-center leading-[34px] !mt-3">
            Get Started with Your Subscription
          </DialogTitle>
          <DialogDescription className="text-[15px] font-medium text-[#4B5563] flex flex-row w-full justify-center items-center text-center leading-[18px] !mt-3">
            Subscribe to OnTrack Agent by completing your profile to enable
            channel creation, video uploads, and revenue generation.
          </DialogDescription>
        </DialogHeader>

        <div className="flex w-full flex-row justify-end items-end">
          <Button
            className="w-[340px] text-[15px] font-semibold"
            onClick={onOpenChange}
            // variant="outline"
          >
            Subscribe
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
