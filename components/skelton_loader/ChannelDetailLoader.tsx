import React from "react";
import VideoCardLoader from "./VideoCardLoader";

const ChannelDetailLoader = ({ width = "100%", height = "auto" }) => {
  return (
    <div
      className="w-full h-full sm:py-4 p-0 !pt-5 bg-transparent text-white animate-pulse"
      style={{ width, height }}
    >
      <div className="flex items-start justify-between md:flex-nowrap flex-wrap-reverse gap-4 pb-5">
        {/* Left Section */}
        <div>
          <div className="flex flex-row gap-2">
            {/* Avatar Placeholder */}
            <div className="h-[114px] w-[114px] bg-gray-200 rounded-lg "></div>
            <div className="flex flex-col">
              {/* Name Placeholder */}
              <div className="flex items-start mt-2">
                <div className="bg-gray-200 w-[200px] h-6 rounded-full"></div>
              </div>
              {/* Channel Count, Members, Videos Placeholder */}
              <div className="flex space-x-2 text-[16px] mt-2 flex-wrap font-medium">
                <div className="bg-gray-200 w-[100px] h-4 rounded-full"></div>
                <div className="bg-gray-200 w-[20px] h-4 rounded-full"></div>
                <div className="bg-gray-200 w-[100px] h-4 rounded-full"></div>
                <div className="bg-gray-200 w-[20px] h-4 rounded-full"></div>
                <div className="bg-gray-200 w-[100px] h-4 rounded-full"></div>
              </div>
              {/* Tags Placeholder */}
              <div className="mt-2 flex space-x-2">
                <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
                <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
                <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
              </div>
            </div>
          </div>
        </div>
        {/* Right Section */}
        <div className="flex flex-col items-end h-full flex-grow space-y-4">
          <div className="flex space-x-3 items-center flex-col">
            {/* Button Placeholder */}
            <div className="flex gap-1 mt-3 ml-2">
              <div className="bg-gray-200 w-[60px] h-[36px] "></div>
              <div className="bg-gray-200 w-[100px] h-[36px] "></div>

              <div className="bg-gray-200 w-[100px] h-[36px] "></div>
            </div>

            <div className="mt-2 flex space-x-2">
              <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
              <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
              <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
            </div>
          </div>
        </div>
      </div>
      <div className="w-full h-full sm:py-4 p-0 p-2  text-white animate-pulse bg-gray-100 rounded-lg">
        {/* Tabs Placeholder */}
        <div className="flex border-b border-gray-200 ">
          <div className="bg-gray-200 w-[100px] h-8 rounded-t-lg"></div>
          <div className="bg-gray-200 w-[100px] h-8 rounded-t-lg ml-4"></div>
        </div>

        {/* Channel Cards Grid Placeholder */}
        <div>
          {/* search placeholder */}
          <div className="flex items-center justify-between px-2 py-3 max-w-full  rounded-lg ">
            <div className="flex items-center w-full max-w-[70%]">
              <div className="flex-1 h-10 bg-gray-200 rounded-full animate-pulse"></div>
            </div>

            <div className="relative ml-4 flex gap-x-3">
              <div className="w-24 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="w-24 h-10 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </div>

          <div className="flex items-start space-x-4 p-4 w-full  rounded-lg ">
            <div className="rounded-lg overflow-hidden  w-[330px]">
              {/* Image Placeholder */}
              <div className="relative h-48 bg-gray-200"></div>
              <div className="p-4">
                {/* Title Placeholder */}
                <div className="bg-gray-200 w-2/3 h-6 rounded-full mb-2"></div>
                {/* Metadata Placeholder */}
                <div className="flex justify-between items-center mb-2">
                  <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
                  <div className="bg-gray-200 w-[80px] h-4 rounded-full"></div>
                </div>
                {/* Tag Placeholder */}
                <div className="bg-gray-200 w-[60px] h-4 rounded-full"></div>
              </div>
            </div>

            <div className="flex-1 space-y-2 ">
              <div className="h-4 bg-gray-200 rounded-lg animate-pulse"></div>

              <div className="flex items-center space-x-2">
                <div className="h-3 w-16 bg-gray-200 rounded-lg animate-pulse"></div>
                <div className="h-3 w-16 bg-gray-200 rounded-lg animate-pulse"></div>
              </div>

              <div className="h-3 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded-lg animate-pulse"></div>
              <div className="h-3 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </div>
          <div className="flex flex-col px-3 mt-4">
            <div className="bg-gray-200 w-[150px] h-6 rounded-full mb-2"></div>

            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="w-[350px]">
                  <VideoCardLoader height="303px" width="350px" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col px-3 mt-4">
            <div className="bg-gray-200 w-[150px] h-6 rounded-full mb-2"></div>

            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="w-[350px]">
                  <VideoCardLoader height="303px" width="350px" />
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col px-3 mt-4">
            <div className="bg-gray-200 w-[150px] h-6 rounded-full mb-2"></div>

            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="w-[350px]">
                  <VideoCardLoader height="303px" width="350px" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChannelDetailLoader;
