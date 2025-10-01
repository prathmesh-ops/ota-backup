import { Dialog, DialogContent } from "@/components/ui/dialog";
import { AlertTriangle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/router";
import Link from "next/link";

interface DeactivatedUserPopupProps {
  open: boolean;
  onClose: () => void;
  message?: string;
}

const DeactivatedUserPopup = ({
  open,
  onClose,
  message = "Your account has been deactivated. Please contact support for assistance."
}: DeactivatedUserPopupProps) => {
  const router = useRouter();

  const handleContactSupport = () => {
    // You can customize this to redirect to support page or open email client
    window.open("mailto:support@ontrackagent.com", "_blank");
  };

  const handleGoHome = () => {
    onClose();
    router.push("/");
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="sm:max-w-md mx-auto text-black bg-white p-0 gap-0"
        //@ts-ignore
        showCross={false}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <div className="p-6">
          <div className="flex flex-col items-center justify-center gap-3 mb-4 px-20">
            <div className="w-24 h-24 min-w-10 rounded-full bg-[#FEE2E2] flex justify-center items-center">
              <AlertTriangle className="w-14 h-14 text-[#DC2626]" />
            </div>
            <div className="flex-1 text-2xl font-semibold">
              Account Deactivated
            </div>
          </div>
          <div className="flex flex-col justify-center items-center">
              Your account has been deactivated. <br/>For assistance, please contact us at <Link href="mailto:support@ontrackagent.com" className="text-blue-600">support@ontrackagent.com</Link>

          </div>
          <div className="flex flex-col sm:flex-row gap-3 mt-6">
            {/* <Button
              onClick={handleContactSupport}
              className="flex-1 bg-[#ea384c] hover:bg-[#d63447] text-white"
            >
              Contact Support
            </Button> */}
            <Button
              onClick={onClose}
              className="flex-1 bg-[#ea384c] hover:bg-[#d63447] text-white"
            >
              Go to Login
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeactivatedUserPopup;
