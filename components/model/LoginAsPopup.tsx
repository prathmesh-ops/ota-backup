import { Dialog, DialogContent } from "@/components/ui/dialog";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { ChevronRight, Eye, Video } from "lucide-react";
import { useRouter } from "next/router";
interface LoginAsPopupProps {
  closeIcon: () => void;
  method?: "Login" | "Signup" | any;
  open: boolean;
  callbackUrl?: string | any;
  modal?: any;
  showCross?: any;
}
const LoginAsPopup = ({
  closeIcon,
  method,
  open,
  callbackUrl,
  modal = false,
  showCross = true,
}: LoginAsPopupProps) => {
  const router = useRouter();

  const handleClick = async (accountType: string) => {
    localStorage.clear();
    localStorage.setItem("account_type", accountType);


   

    const redirectPath =
      method === "Login"
        ? "/auth/login"
        : `/auth/signup?callbackUrl=${encodeURIComponent(
            callbackUrl || router.asPath
          )}`;
    localStorage.setItem("intendedRedirect", redirectPath);
    closeIcon();
    // Perform the redirect
    await router.push(redirectPath);
  };
  return (
    <Dialog
      modal={modal}
      open={open}
      onOpenChange={() => (modal ? undefined : closeIcon())}
    >
      <DialogContent
        onInteractOutside={(e) => e.preventDefault()}
        className="sm:max-w-xl mx-auto text-black bg-white p-0 gap-0"
        //@ts-ignore
        showCross={showCross}
        disableAutoFocus
        forceMount
        initialFocus={null}
      >
        <div className="pt-4 px-6">
          <h1 className="text-2xl font-medium text-[#111827]">Continue as</h1>
        </div>

        <div className="p-6 space-y-6">
          <div
            className="flex gap-x-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
            onClick={() => handleClick(ACCOUNT_TYPE?.WATCHER)}
          >
            <div className="p-3 bg-[#FFEFEF] rounded-lg">
              <Eye className="w-7 h-7 text-[#ea384c]" />
            </div>
            <div className="flex-1 flex flex-col justify-around">
              <h2 className="text-lg font-medium text-black">
                Video Watcher/Learner
              </h2>
              <p className="text-sm text-gray-500">
                Watch videos, explore channels and buy on market place
              </p>
            </div>
            <div className="flex align-middle items-center">
              <ChevronRight />
            </div>
          </div>
          <div
            className="flex gap-x-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
            onClick={() => handleClick(ACCOUNT_TYPE?.CREATOR)}
          >
            <div className="p-3 bg-[#FFEFEF] rounded-lg flex justify-center items-center">
              <Video className="w-7 h-7 text-[#ea384c]" />
            </div>
            <div className="flex-1 flex flex-col justify-around">
              <h2 className="text-lg font-medium text-black">Video Creator</h2>
              <p className="text-sm text-gray-500">
                Create your channel, upload videos and sell your products
              </p>
            </div>
            <div className="flex align-middle items-center">
              <ChevronRight />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
export default LoginAsPopup;
