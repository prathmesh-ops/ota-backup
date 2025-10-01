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
import { Cross, SquareArrowOutUpRight, X } from "lucide-react";

interface MembershipModalProps {
  onSubscribeOta?: any;
  onOpenChange?: any;
}

export function SetupStripeModal({
  onSubscribeOta,
  onOpenChange,
}: MembershipModalProps) {
  const setupStripe = async () => {
    const response = await Api.getRefreshStripeUrl();
    if (response?.data?.onboardingUrl) {
      window.location.replace(response.data.onboardingUrl);
      onOpenChange();
    } else {

    }
  };
  return (
    <Dialog open={onSubscribeOta} onOpenChange={onOpenChange}>
      <DialogContent className="sm:!max-w-[105px] min-w-[400px] gap-6 p-6">
        <DialogHeader className="flx flex-col justify-center items-center">
          <div className="rounded-full bg-[#FFCD6921]  w-fit h-fit flex flex-row justify-center items-center">
            <Crown className="w-[95px] h-[95px] p-4" alt="crown" />
          </div>
          <DialogTitle className="text-[27px] font-semibold text-[#111827] flex flex-row w-full justify-center text-center leading-[34px] !mt-3">
            Set Up Your Payment Account
          </DialogTitle>
          <DialogDescription className=" font-medium text-[#4B5563] flex flex-col w-full justify-center items-center text-center leading-[18px] !mt-3">
            <div className="mb-1 text-[15px] text-[#ea384c]">
              Congratulations on subscribing!
            </div>
            <div className="text-[13px]">
              To start earning, please create and set up your payment account
              through Stripe. This will enable you to receive payouts
              seamlessly.
            </div>
          </DialogDescription>
        </DialogHeader>

        <div className="flex w-full flex-row justify-end items-end">
          <Button
            onClick={setupStripe}
            className=" bg-[#635BFF] hover:bg-[#635BFF] mt-3 w-full h-[35px] text-[14px] font-medium"
          >
            Set Up Payment Account
            <SquareArrowOutUpRight className="!w-3 !h-3" />{" "}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
