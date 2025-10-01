import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import React from "react";


interface CreatorHeaderProps {
  name: string;
  subscribers: string;
  videos: string;
  avatarUrl: string;
  channelsCount: any;
}

export const CreatorHeader = ({ name, subscribers, videos, avatarUrl, channelsCount }: CreatorHeaderProps) => {
  return (
    <div className="flex flex-col md:flex-row items-center md:items-center gap-4 bg-white rounded-lg ">
      <Avatar className="h-[49px] w-[49px] border-2 border-gray-200">
        <AvatarImage src={avatarUrl} alt={name} />
        <AvatarFallback className="text-red-700 font-bold text-[25px]">{name ? name[0] : ""}</AvatarFallback>
      </Avatar>
      <div className="flex flex-col flex-grow gap-2">
        <h1 className="text-[18px] font-bold text-[#1D1D1D]">{name}</h1>
        <div className="flex flex-wrap gap-2 font-medium text-[#1D1D1D] text-[12px]">
          <span className="font-medium">{channelsCount} Channels</span>
          <span>|</span>
          <span className="font-medium">{subscribers} Members</span>
          <span>|</span>
          <span>{videos} Videos</span>
        </div>
      </div>

      {/* <p className=" text-black"> Hello</p> */}
    </div>


 
  );
};

