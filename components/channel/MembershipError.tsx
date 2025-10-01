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
import { useCallback, useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { toast } from "react-toastify";

interface MembershipModalProps {
  openBuyMembership?: any;
  onOpenChange?: any;
  onConfirm?: any;
}

export function MembershipError({
  openBuyMembership,
  onOpenChange,
  onConfirm,
}: MembershipModalProps) {
  const handleKeyDown = useCallback((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      // Do nothing - prevent default ESC behavior
      event.preventDefault();
    }
  }, []);

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!openBuyMembership) return null;
  return openBuyMembership ? (
    <div onClick={(e) => e.stopPropagation()}  className="fixed z-[10] inset-0 bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-fit px-12 w-full p-6 shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center justify-center gap-4">
          <div className="rounded-full bg-[#FFCD6921]  w-[110px] h-[110px] flex justify-center items-center">
            <Crown className="w-[74px] h-[56px]" alt="crown" />
          </div>
          <div className="flex-1">
            <div className="flex flex-row justify-between items-center">
              <div className="w-[300px]">
                <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                Creator payment account not onboarded
                </h2>
                <p className="text-gray-600 mb-6 text-center">
                  Channel Membership unlocks premium videos, exclusive content,
                  and exciting benefits.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <button
                onClick={onOpenChange}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium",
                  "border border-gray-300 text-black",
                  "transition-colors duration-200"
                )}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium",
                  "bg-[#ea384c] text-white hover:bg-red-600",
                  "transition-colors duration-200"
                )}
              >
                Proceed to Payment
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
