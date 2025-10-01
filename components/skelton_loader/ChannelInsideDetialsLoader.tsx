import React from "react";
import VideoCardLoader from "./VideoCardLoader";

export default function ChannelInsideDetialsLoader() {
  return (
    <div className="w-full">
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
  );
}
