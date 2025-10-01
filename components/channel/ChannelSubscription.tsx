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
import { useState, useRef, useEffect } from "react";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
interface MembershipModalProps {
  openBuyMembership?: any;
  onOpenChange?: any;
  onConfirm?: any;
}
export function ChannelSubScription({
  openBuyMembership,
  onOpenChange,
  onConfirm,
}: MembershipModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
        onOpenChange();
      }
    };
    if (openBuyMembership) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [openBuyMembership, onOpenChange]);
  return openBuyMembership ? (
    <div className="fixed z-[10] inset-0 bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div 
        ref={modalRef}
        className="bg-white rounded-2xl max-w-fit w-full shadow-xl py-6 animate-in zoom-in-95 duration-200"
      >
        <div className="flex flex-col items-center justify-center gap-4">
          <div className=" rounded-full bg-[#FFCD6921]  w-[110px] h-[110px] flex justify-center items-center">
            <Crown className="w-[74px] h-[56px]" alt="crown" />
          </div>
          <div className="flex-1 px-12">
            <div className="flex flex-row justify-between items-center">
              <div className="w-[300px]">
                <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                  You need to buy Channel membership to watch videos
                </h2>
                <p className="text-gray-600 mb-6 text-center">
                  Channel Membership unlocks premium videos, exclusive content,
                  and exciting benefits.
                </p>
              </div>
            </div>
            <div className="flex justify-center gap-3 w-full">
              <button
                onClick={onOpenChange}
                className={cn(
                  "px-4 py-2 rounded-lg w-full font-medium",
                  "border border-gray-300 text-black",
                  "transition-colors duration-200"
                )}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={cn(
                  "px-4 py-2 min-w-fit rounded-lg font-medium",
                  "bg-[#ea384c] text-white hover:bg-red-600",
                  "transition-colors duration-200"
                )}
              >
                Open to Channel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  ) : (
    <></>
  );
}