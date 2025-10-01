import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/router";
import Api from "@/services/ApiServices";
import { CreditCard } from "lucide-react";
import { getAccountInfo } from "@/constants/utils/apiUtils";

interface UpdatePaymentMethodPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profileCompletion: number;
  hasPaymentMethod: boolean;
}

const PAYMENT_POPUP_DELAY = 3 * 60 * 1000; // 3 minutes in milliseconds
const DASHBOARD_VISIT_TIME_KEY = "dashboard_visit_time";

const UpdatePaymentMethodPopup: React.FC<UpdatePaymentMethodPopupProps> = ({
  open,
  onOpenChange,
  profileCompletion,
  hasPaymentMethod,
}) => {
  const router = useRouter();
  const [shouldShow, setShouldShow] = useState(false);
  const [popupTimer, setPopupTimer] = useState<NodeJS.Timeout | null>(null);

  // Set up the initial timer when the component mounts
  useEffect(() => {
    // Only proceed if conditions are met
    if (profileCompletion !== 80 || hasPaymentMethod) {
      return;
    }

    // If the popup is already open (set from parent component), set up recurring timer
    if (open) {
      // Record the time when user landed on the dashboard
      localStorage.setItem(DASHBOARD_VISIT_TIME_KEY, new Date().getTime().toString());

      // Set up recurring timer for every 3 minutes
      setupRecurringTimer();
      return;
    }

    // Record the time when user landed on the dashboard if not already set
    if (!localStorage.getItem(DASHBOARD_VISIT_TIME_KEY)) {
      localStorage.setItem(DASHBOARD_VISIT_TIME_KEY, new Date().getTime().toString());
    }

    // Calculate how much time has passed since landing on the dashboard
    const visitTime = parseInt(localStorage.getItem(DASHBOARD_VISIT_TIME_KEY) || new Date().getTime().toString());
    const currentTime = new Date().getTime();
    const timeElapsed = currentTime - visitTime;

    // If 3 minutes have already passed, show immediately
    if (timeElapsed >= PAYMENT_POPUP_DELAY) {
      setShouldShow(true);
      onOpenChange(true);
      return;
    }

    // Otherwise, set a timer for the remaining time
    const remainingTime = PAYMENT_POPUP_DELAY - timeElapsed;
    const timer = setTimeout(() => {
      setShouldShow(true);
      onOpenChange(true);

      // Set up recurring timer for every 3 minutes
      setupRecurringTimer();
    }, remainingTime);

    setPopupTimer(timer);

    return () => {
      if (popupTimer) clearTimeout(popupTimer);
    };
  }, [profileCompletion, hasPaymentMethod, open]);

  // Function to set up recurring timer
  const setupRecurringTimer = () => {
    const timer = setInterval(() => {
      // Only show if not already showing
      if (!open) {
        setShouldShow(true);
        onOpenChange(true);
      }
    }, PAYMENT_POPUP_DELAY);

    setPopupTimer(timer);
  };

  // Clean up when component unmounts
  useEffect(() => {
    return () => {
      if (popupTimer) {
        if (typeof popupTimer === 'number') {
          clearTimeout(popupTimer);
        } else {
          clearInterval(popupTimer);
        }
      }
      // Clear the dashboard visit time when navigating away
      localStorage.removeItem(DASHBOARD_VISIT_TIME_KEY);
    };
  }, [popupTimer]);

  const handleUpdatePayment =async () => {
    // Clear the dashboard visit time when navigating to payment page
    localStorage.removeItem(DASHBOARD_VISIT_TIME_KEY);

    // Clear any existing timers
    if (popupTimer) {
      if (typeof popupTimer === 'number') {
        clearTimeout(popupTimer);
      } else {
        clearInterval(popupTimer);
      }
    }

    const payload={
      //@ts-ignore
      creator_id:getAccountInfo()?.id
    }
    const response =await Api.updateStrpeDetails(payload)
    if(response.status){
      if (typeof window !== "undefined"){
        // window.location.href = response.data.returnUrl;
        localStorage.setItem("clientUpdate",JSON.stringify(response.data))
        router.push("/payments/update-payments")
      }
    }
    onOpenChange(false);
  };

  // Handle dialog close
  const handleDialogChange = (open: boolean) => {
    onOpenChange(open);

    // If dialog is closed, reset the timer
    if (!open && profileCompletion === 80 && !hasPaymentMethod) {
      // Clear existing timer
      if (popupTimer) {
        if (typeof popupTimer === 'number') {
          clearTimeout(popupTimer);
        } else {
          clearInterval(popupTimer);
        }
      }

      // Set a new timer for 3 minutes
      const timer = setTimeout(() => {
        setShouldShow(true);
        onOpenChange(true);
      }, PAYMENT_POPUP_DELAY);

      setPopupTimer(timer);
    }
  };

  // Only render if we should show it
  if (!open && !shouldShow) return null;

  return (
    <Dialog open={open} onOpenChange={handleDialogChange}>
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader className="flex flex-col items-center text-center">
          <div className="rounded-full bg-red-100 p-3 mb-4">
            <CreditCard className="h-12 w-12 text-red-600" />
          </div>
          <DialogTitle className="text-xl font-semibold">
            Update Your Payment Method
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            We noticed you haven't added a payment method yet. Please update your card details to ensure uninterrupted service.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center mt-4">
          <Button onClick={handleUpdatePayment} className="w-full">
            Update Payment Method
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default UpdatePaymentMethodPopup;
