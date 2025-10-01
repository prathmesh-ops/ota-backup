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
  setShowModal?: any;
  setType?: any;
  modal?: boolean;
  showCross?:any
  callbackUrl?:any
}

export default function ConfirmationPopup({
  open,
  onOpenChange,
  setShowModal,
  setType,
  modal = false,
  showCross=true,
  callbackUrl,
}: MembershipModalProps) {
  const router = useRouter();

  if (!open) return null;
  return open ? (
    <>
      <Dialog
        modal={true}
        open={open}
        onOpenChange={() => (modal ? null : onOpenChange())}
      >
        <DialogContent
          onInteractOutside={(e) => e.preventDefault()}
          className="sm:!max-w-[105px] min-w-[400px] gap-6 p-6"
          //@ts-ignore
          showCross={showCross}
        >
          <DialogHeader>
            <div className="flex flex-row w-full justify-center mb-4 mt-2">
              <CircleAlert className="text-[#ea384c] !w-[70px] !h-[70px] !text-[50px]" />
            </div>
            <DialogTitle className="text-[30px] font-semibold text-[#111827] flex flex-row w-full justify-center">
              Authentication Required
            </DialogTitle>
            <DialogDescription className="text-[15px] font-medium text-[#4B5563] flex flex-row w-full justify-center !-mt-0.5">
              Please log in or sign up to continue
            </DialogDescription>
          </DialogHeader>

          <div className="flex w-full flex-col gap-4 justify-center items-center">
            <Button
              className="w-[340px] text-[15px] font-semibold "
              onClick={(e: any) => {
                setType("SignUP");
                setShowModal(true);
                onOpenChange();
              }}
            >
              Sign Up
            </Button>
            <p className="text-[14px]">
              Already have an account?{" "}
              <span
                className="text-primary-default font-bold hover:underline cursor-pointer"
                onClick={(e: any) => {
                  router.push(callbackUrl?`/auth/login?callbackUrl=${encodeURIComponent(callbackUrl)}`:`/auth/login?callbackUrl=${encodeURIComponent(router.asPath)}`);
                  onOpenChange();
                }}
              >
                Login
              </span>
            </p>
            {/* <Button 
            className="w-[200px]  text-[15px] font-semibold bg-primary hover:bg-primary/90"
            onClick={(e:any) =>{ setType("Login");setShowModal(true);onOpenChange()}}
          >
            Log In
          </Button> */}
          </div>
        </DialogContent>
      </Dialog>
    </>
  ) : (
    <></>
  );
}
