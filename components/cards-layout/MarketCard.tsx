import { Dot } from "lucide-react";
import Image from "next/image";
import React from "react";

const MarketDiscCard = ({ card }: any) => {
  return (
    <div>
      <div className="bg-[#1A1A1A] w-[465px] h-[174px] flex flex-row items-start p-[11px] rounded-xl gap-4 relative">
        <div>
          <Image
            className="h-[152px] !w-[152px] object-cover rounded-xl"
            src={"https://picsum.photos/400/300?random=8"}
            alt="market"
            width={152}
            height={152}
          />
        </div>
        <div className="flex flex-col gap-[5px] w-[250px] mt-2">
          <div className="text-[#B7B9D2] text-[13px]">
            {card?.instructor?.name}
          </div>
          <div className="text-white text-[16px] font-medium">
            {card?.title}
          </div>
          <div className="flex flex-row items-center text-[#808191] text-[12px]">
            {(card?.stats?.purchases / 1000).toFixed(1)}K bought <Dot />{" "}
            {card?.stats?.timeAgo}{" "}
          </div>
          <div className=" text-[#808191] text-[18px] gap-2">
            ${card?.price}
          </div>
        </div>
        <div className="absolute top-3 right-3 bg-[#D71E3A] text-[#F3F4F6] text-[11px] rounded-3xl px-2 py-1 !mr-0">
          {card?.type}
        </div>
      </div>
    </div>
  );
};

export default MarketDiscCard;
