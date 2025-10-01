import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";

interface ChannelCardProps {
  title: string;
  videos: number;
  members: number;
  price: number;
  category: string;
  rating: number;
  thumbnailUrl: string;
  isPrice?: boolean;
}

const ChannelCards: React.FC<ChannelCardProps> = ({
  title,
  videos,
  members,
  price,
  category,
  rating,
  thumbnailUrl,
  isPrice,
}) => {
  const [src, setSrc] = useState("");
  useEffect(() => {
    setSrc(thumbnailUrl);
  }, [thumbnailUrl]);
  return (
    <div
      className={`bg-white rounded-lg overflow-hidden w-[258px] h-[${
        isPrice ? "350px" : "275px"
      }]  !mr-0`}
    >
      <div className="relative !mr-0  overflow-hidden rounded-2xl ">
        <Image
          src={src}
          alt="Channel Thumbnail"
          className="w-[258px] h-[190px]  object-cover"
          width={256}
          height={190}
          onError={() => {
            setSrc("https://picsum.photos/400/300?random=7");
          }}
        />
        <div className="absolute top-2 right-2 bg-[#D71E3A] text-[#F3F4F6] text-[11px] rounded-3xl px-2 py-1 !mr-0">
          {category}
        </div>
        <div className="absolute bottom-1 right-1 bg-[#00000059] text-white text-xs rounded-3xl px-2 py-1 !mr-0">
          <div className="flex items-center !mr-0 gap-x-1 ">
            <span className=" ">
              <Star className="text-[#FFD540] fill-[#FFD540] w-[19px] h-[19px]" />
            </span>
            <span className="text-white text-[14px]">{rating}</span>
          </div>
        </div>
      </div>
      <div className="py-4  !mr-0 flex flex-col gap-y-2">
        <h2 className="text-[18px] font-semibold text-[#202020] overflow-hidden text-ellipsis line-clamp-1 w-full">
          {title}
        </h2>
        <p className="text-[#444444] text-[16px] font-medium">
          {videos} Videos |{" "}
          {members === undefined ? 0 : (members / 1000).toFixed(0) + "k"}{" "}
          Members
        </p>

        {isPrice && (
          <p className="text-[#202020] text-[18px] font-semibold">{price}</p>
        )}
      </div>
    </div>
  );
};

export default ChannelCards;
