import React from "react";

const VideoCardLoader = ({ height = "350px", width = "100%",className="" }) => {
  return (
    <div
      className={`bg-gray-800 rounded-[10px] overflow-hidden text-white flex flex-col animate-pulse ${className}`}
      style={{ minHeight: height, width: width }}
    >
      <div className="relative">
        <div className="w-full h-40">
          <div className="w-full h-full bg-gray-200"></div>
          <div className="w-12 h-12 bg-gray-200 rounded-full absolute top-1/2 -translate-y-1/2 left-1/2 -translate-x-1/2"></div>
        </div>
        <div className="absolute -bottom-[36px] right-4 w-[60px] h-[60px] rounded-full border-2 border-gray-300 flex justify-center items-center">
          <div className="rounded-full w-[50px] h-[50px] bg-gray-300"></div>
        </div>
        <div className="absolute top-2 right-2 bg-gray-200 text-white text-xs rounded-lg px-2 py-1 h-4 w-10"></div>
      </div>
      <div className="px-4 py-5 flex flex-col flex-1 gap-y-2 bg-white text-black w-full">
        <div className="text-[13px] font-normal text-[#444444] line-clamp-1 h-4 bg-gray-200 w-3/4"></div>
        <h3 className="text-[16px] font-semibold text-[#202020] line-clamp-2 h-4 bg-gray-200 w-1/2"></h3>
        <p className="text-sm font-normal text-[#444444]">
          <span className="h-4 bg-gray-200 rounded w-1/4"></span>
        </p>
      </div>
      <div className="text-[#202020] text-[18px] font-semibold px-4 pb-9 h-4 bg-white w-full">
        <p className="text-sm font-normal text-[#444444] flex items-center">
          <span className="h-4 bg-gray-200 rounded w-1/4 mr-2"></span>
          <span className="h-4 bg-gray-200 rounded w-1/6"></span>
        </p>
      </div>
    </div>
  );
};

export default VideoCardLoader;
