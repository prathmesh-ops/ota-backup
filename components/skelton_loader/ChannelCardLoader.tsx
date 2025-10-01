import React from "react";

const ChannelCardLoader = ({ height = "350px", width = "100%" }) => {
  return (
    <div
      className="bg-white rounded-lg overflow-hidden cursor-pointer relative animate-pulse"
      style={{ height, width }}
    >
      {/* Image Placeholder */}
      <div className="relative overflow-hidden rounded-t-xl">
        <div className="h-48 bg-gray-200"></div>
        <div className="absolute top-4 right-4 flex flex-row gap-2 items-center">
          <div className="bg-gray-200 rounded-full px-3 py-1 w-20"></div>
        </div>
      </div>
      <div className="p-4 flex flex-col gap-y-2">
        {/* Title Placeholder */}
        <h2 className="bg-gray-200 rounded w-2/3 h-6"></h2>
        {/* Subtitle Placeholder */}
        <p className="bg-gray-200 rounded w-1/2 h-4 mt-2"></p>
        {/* Metadata Placeholder */}
        <div className="flex justify-between items-center mt-2">
          <div className="flex items-center gap-2">
            <div className="bg-gray-200 rounded w-16 h-4"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChannelCardLoader;
