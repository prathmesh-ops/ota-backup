//@ts-nocheck
/* eslint-disable */
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlayCircle } from "lucide-react";

interface HeroProps {
  heading: string;
  buttonText: string;
  profile: {
    avatarUrl: string;
    avatarFallback: string;
    name: string;
    role: string;
  };
  duration: string;
  imageUrl: string;
}

const HeroSection = ({
  heading,
  buttonText,
  profile,
  duration,
  imageUrl
}: HeroProps) => {
  return (
    <div className="relative w-full bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 flex items-center justify-center rounded-3xl ">
      <div className="max-w-7xl w-full flex  gap-12 items-center">
        {/* Left Section */}
        <div className="space-y-12 rounded-3xl 2xl:p-10 p-6 md:w-[70%] w-full relative z-20" style={{background: 'linear-gradient(90deg, #224694 66.47%, rgba(34, 71, 148, 0) 100%)'}}>
          <h1 className="text-3xl md:text-5xl max-w-[450px] font-semibold text-white sm:!leading-[48px] ">
            {heading}
          </h1>

          <Button
            // size="lg"
            className="text-base text-white rounded-full px-8 py-6 flex items-center gap-2 justify-between relative"
          >
            <PlayCircle className="!w-[30px] !h-[30px] -ml-[20px]" />
            {buttonText}
          </Button>

          <div className="flex items-center gap-4 mt-8">
            <Avatar className="h-12 w-12 border-2 border-white">
              <AvatarImage src={profile.avatarUrl} className="object-cover" />
              {/* <AvatarFallback>{profile.avatarFallback}</AvatarFallback> */}
            </Avatar>
            <div>
              <p className="text-white text-sm font-medium">{profile?.name}</p>
              <p className="text-white font-normal text-[7px]">{profile?.role}</p>
            </div>
          </div>
        </div>

        {/* Right Section */}
        <div className="max-w-[42%] h-full ">
          <div>
            <div className="absolute right-0 top-0 h-full">
              <img
                src={imageUrl}
                alt="Professional"
                className="w-full h-full object-cover rounded-3xl"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default HeroSection;