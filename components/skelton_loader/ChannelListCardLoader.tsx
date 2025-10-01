import React from 'react';

const ChannelListCardLoader = () => {
  return (
    <div className="flex items-center justify-between bg-white py-4 cursor-pointer max-sm:flex-col items-stretch hover:bg-slate-50 animate-pulse">
      {/* Left Section */}
      <div className="flex max-sm:w-full">
        <div className="mr-4 bg-gray-200 rounded-[8px] max-h-[90px] w-[90px]"></div>
        <div className="flex flex-col">
          <div className="flex items-center">
            <div className="bg-gray-200 h-4 w-32 rounded mb-2"></div>
            <div className="bg-gray-200 h-4 w-16 rounded ml-2"></div>
          </div>
          <div className="flex space-x-1 text-sm mt-2 max-sm:flex-wrap">
            <div className="bg-gray-200 h-4 w-24 rounded"></div>
            <div className="bg-gray-200 h-4 w-24 rounded ml-2"></div>
            <div className="bg-gray-200 h-4 w-24 rounded ml-2"></div>
          </div>
          <div className="bg-gray-200 h-4 w-24 rounded mt-auto mb-1"></div>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex flex-col items-end h-full justify-between max-sm:items-center max-sm:w-full max-sm:justify-between max-sm:mt-2 max-sm:flex-row-reverse">
        <div className="bg-gray-200 h-9 w-[90px] rounded-[8px]"></div>
        <div className="flex flex-wrap gap-2 text-end mt-6">
          <div className="bg-gray-200 h-6 w-16 rounded"></div>
          <div className="bg-gray-200 h-6 w-16 rounded ml-2"></div>
          <div className="bg-gray-200 h-6 w-16 rounded ml-2"></div>
        </div>
      </div>
    </div>
  );
};

export default ChannelListCardLoader;
