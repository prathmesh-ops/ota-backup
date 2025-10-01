import React from 'react';

const ProfileCardLoader = ({ height = "320px", width = "100%" }) => {
  return (
    <div
      className="bg-white rounded-xl border border-gray-300 overflow-hidden flex flex-col cursor-pointer pb-2 animate-pulse "
      style={{ height, width }}
    >
      {/* Profile Picture Placeholder */}
      <div className="relative h-24 bg-gray-400 flex items-center justify-center">
        <div
          className="rounded-full bg-gray-200 -mb-16"
          style={{ height: '110px', width: '110px' }}
        ></div>
      </div>
      <div className="flex-1 pt-8 px-4">
        {/* Name Placeholder */}
        <div className="text-center pt-4 pb-2">
          <div className="h-6 bg-gray-200 w-2/3 mx-auto rounded-full"></div>
        </div>
        {/* Channels and Videos Placeholder */}
        <div className="text-center flex justify-center gap-2">
          <div className="h-4 bg-gray-200 w-16 rounded-full"></div>
          <div className="h-4 bg-gray-200 w-16 rounded-full"></div>
        </div>
        {/* Buttons Placeholder */}
        <div className="flex justify-center gap-2 gap-y-4 mb-4 flex-wrap pt-6">
          <div className="px-4 py-1 bg-gray-200 rounded-full text-xs capitalize" style={{ width: '100px' }}></div>
          <div className="px-4 py-1 bg-gray-200 rounded-full text-xs capitalize" style={{ width: '100px' }}></div>
          <div className="px-4 py-1 bg-gray-200 rounded-full text-xs capitalize" style={{ width: '100px' }}></div>
          <div className="px-4 py-1 bg-gray-200 rounded-full text-xs capitalize" style={{ width: '100px' }}></div>

        </div>
        {/* Link Placeholder */}
      
      </div>
    </div>
  );
};

export default ProfileCardLoader;
