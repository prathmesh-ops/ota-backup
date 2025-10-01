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
import { useRouter } from "next/router";

interface MembershipModalProps {
  open?: any;
  onOpenChange?: any;
  title?: any;
  subText?: any;
}

export default function UpgradePlanModal({
  open,
  onOpenChange,
  subText,
  title,
}: MembershipModalProps) {
      const router = useRouter();
    
  if (!open) return null;
  return open ? (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-lg gap-6 px-6 py-10">
          <DialogHeader>
            <div className="flex flex-row w-full justify-center mb-4 mt-2">
              <CircleAlert className="text-[#ea384c] !w-[100px] !h-[100px] !text-[50px]" />
            </div>
            <DialogTitle className="text-[30px] font-semibold text-[#111827] flex flex-row w-full justify-center">
              {title}
            </DialogTitle>
            <DialogDescription className="text-[15px] px-8 font-medium text-[#4B5563] flex flex-row w-full justify-center items-center text-center">
              {subText}
            </DialogDescription>
          </DialogHeader>

          <div className="flex w-full flex-row justify-center gap-4 items-end">
            <Button
              className="w-full text-[15px] font-semibold"
              onClick={onOpenChange}
              variant="outline"
            >
              Close
            </Button>
            <Button
              className="w-full text-[15px] font-semibold"
              onClick={()=>{onOpenChange();router.push("/pricing?upgrade=true")}}
              // variant="outline"
            >
              Upgrade
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  ) : (
    <></>
  );
}
