import React from "react";

import ChannelCardLoader from "./ChannelCardLoader";

const ProfileDetailLoader = ({ width = "100%", height = "auto" }) => {
  return (
    <div
      className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent text-white animate-pulse"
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
              <div className="bg-gray-200 w-[60px] h-[36px] rounded-lg "></div>
              {/* <div className="bg-gray-200 w-[5px] h-[36px] "></div> */}

           
            </div>

       
          </div>
        </div>
      </div>
      <div className="w-full h-full sm:py-4 p-2  text-white animate-pulse bg-gray-100 rounded-lg">
        {/* Tabs Placeholder */}
        <div className="flex border-b border-gray-200 ">
          <div className="bg-gray-200 w-[100px] h-8 rounded-t-lg"></div>
          <div className="bg-gray-200 w-[100px] h-8 rounded-t-lg ml-4"></div>
        </div>
      

        {/* Channel Cards Grid Placeholder */}
        <div>
          <div className="flex flex-col px-3 mt-4">
            <div className="grid grid-cols-4 gap-4">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="w-[350px]">
                  <ChannelCardLoader height="303px" width="350px" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileDetailLoader;
