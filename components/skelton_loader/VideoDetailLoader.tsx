import React from "react";

const VideoDetailLoader = () => {
  return (
    <div>
      <div className="w-full max-w-full mx-auto bg-transparent shadow-md rounded-lg p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="w-2/4 h-6 bg-gray-300 rounded animate-pulse"></div>
          <div className="w-12 h-6 bg-gray-300 rounded animate-pulse"></div>
        </div>
   
      </div>

      <div className="flex  bg-white rounded-lg shadow-md p-4 w-full min-h-[50vh]">
        <div className="relative w-3/4 h-[70vh] bg-gray-200 rounded-lg animate-pulse mb-4 overflow-hidden ">
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-gray-300 rounded-full flex items-center justify-center">
            <svg
              className="w-6 h-6 text-white"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M5 3v18l11-9L5 3z"
              ></path>
            </svg>
          </div>
        </div>

        <div className="w-1/4 bg-gray-200 h-[70vh] animate-pulse rounded-lg ml-1">

        </div>
      </div>
    </div>
  );
};

export default VideoDetailLoader;
