import React from 'react';
import ChannelListCardLoader from './ChannelListCardLoader';

// Skeleton Loader for the entire Channels section
const ChannelsSkeletonLoader = () => {
  return (
    <div className="p-4 bg-white rounded-lg shadow-md animate-pulse">
      {/* Header Section */}
      <div className="flex justify-between items-center mb-4">
        <div className="bg-gray-200 h-10 w-64 rounded"></div>
        <div className="bg-gray-200 h-10 w-32 rounded"></div>
      </div>

      {/* Channel Cards */}
      <div className="space-y-4">
        <ChannelListCardLoader />
        <ChannelListCardLoader />
        <ChannelListCardLoader />
        <ChannelListCardLoader />
        <ChannelListCardLoader />
      </div>
    </div>
  );
};

export default ChannelsSkeletonLoader;
