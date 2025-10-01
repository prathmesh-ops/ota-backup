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

interface MembershipModalProps {
  openBuyMembership?: any;
  onOpenChange?: any;
  onConfirm?:any;
}

export function VideoPurchaseModal({
  openBuyMembership,
  onOpenChange,
  onConfirm
}: MembershipModalProps) {
  return openBuyMembership ? (
    <div className="fixed z-[10] inset-0 bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-fit w-full px-6 p-6 shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex flex-col items-center justify-center gap-4">
        <div className="rounded-full bg-[#FFCD6921] w-[110px] h-[110px] flex justify-center items-center">
                <Crown className="w-[74px] h-[56px]" alt="crown" />
              </div>
          <div className="flex-1">
            <div className="flex flex-row gap-3 justify-between items-center">
              <div className="w-[350px]">
                <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">
                  Purchase required to enjoy this exclusive content
                </h2>
                <div className="text-gray-600 mb-6 text-center">
                  Your access to this exclusive content is just a step away.
                  Complete the purchase to continue.
                </div>
              </div>
              
            </div>
            <div className="flex justify-center gap-3">
              <button
                onClick={onOpenChange}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium w-1/2",
                  "border border-gray-300 text-black",
                  "transition-colors duration-200"
                )}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium w-full",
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
