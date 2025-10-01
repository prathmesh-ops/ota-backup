import React from "react";
import { cn } from "@/lib/utils";
import { Check, Star } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import { formatText, slugify } from "@/utils/text_utils";

interface HorizontalCardProps {
  channel?: any;
  isNew?: boolean;
  className?: string;
}

const ChannelHorizontalCard = ({
  channel,
  isNew = false,
  className,
}: HorizontalCardProps) => {
  const router = useRouter();
  const {
    thumbnail_url,
    name,
    id,
    description,
    video_count: videos,
    member_count: members,
    average_rating: rating,
    creator_name
  } = channel;
  return (
    <div
      className={cn(
        "group relative !h-[80px] flex-row gap-2 cursor-pointer rounded-2xl bg-white flex w-full max-w-md scale-in hover-lift !border-0 card-shadow",
        className
      )}
      onClick={() => router.push(`/channel/${slugify(name,id)}`)}
    >
      {/* Left side - Image */}
      <div className=" w-1/3 overflow-hidden">
        <div className=" w-full h-full rounded-2xl  bg-black">
          <Image
            src={thumbnail_url ||"/images/ontrack_logo.png"}
            alt="thumbnail_url"
            width={100}
            height={90}
            className="w-full h-full object-cover rounded-xl "
          />
        </div>
      </div>

      {/* Right side - Content */}
      <div className="w-2/3 flex flex-col justify-start">
        <div className="mt-2">
          {/* Rating */}


          {/* Title */}
          <div className="font-semibold text-[15px] text-left line-clamp-1 text-ellipsis">{name}</div>
        </div>

        {/* Stats */}
        <div className="text-left text-[12px] text-gray-500 mb-2">
          <ul className="list-disc ml-5"> 
            <li> {videos} Videos </li> 
            <li> {members} Members </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default ChannelHorizontalCard;
