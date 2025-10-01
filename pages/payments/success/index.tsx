import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CircleCheck } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import React from "react";
import Checkmark from "../../../public/images/checkmark.svg";

const Index = () => {
  const router = useRouter();
  const { id, slug, channel_id, video_id, promoted_Id } = router?.query;
  const redirectIon = () => {
    if (video_id) {
      router.push(`/channel/${channel_id}/video/${video_id}`);
    } else if (channel_id) {
      router.push(`/channel/${channel_id}`);
    } else if (promoted_Id) {
      router.push(`/channel/${promoted_Id}`);
    } else {
      router.push(`/video-creator-dashboard`);
    }
  };
  return (
    <div className="!min-h-screen !min-w-screen absolute top-0 left-0 h-screen w-screen z-[1000] flex items-center justify-center bg-gray-50 p-4">
      <div className="w-full h-full max-w-screen  bg-white p-8 rounded-xl shadow-lg">
        <div className="w-full flex flex-row justify-center items-center">
          <Card className="max-w-3xl mx-auto my-10 p-8 bg-white rounded-lg shadow-md">
            <div className="flex items-center justify-center mb-4">
              <Checkmark alt="video" />
            </div>
            <div className="text-3xl font-semibold text-center mb-2">
              {channel_id || video_id
                ? "Payment Successful"
                : "Thanks for subscribing"}
            </div>
            {/* <div className="flex justify-between items-center p-4 bg-gray-100 rounded-lg text-xl">
        <div className="text-lg font-semibold">TEST</div>
        <div className="text-lg font-semibold">$3.00</div>
      </div> */}
            <div className="mt">
              <Button
                type="button"
                className="w-full mt-8"
                onClick={redirectIon}
              >
                Back to{" "}
                {video_id
                  ? "Video Datails"
                  : channel_id
                  ? "Channel Details"
                  : "Home"}{" "}
                Page
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;
