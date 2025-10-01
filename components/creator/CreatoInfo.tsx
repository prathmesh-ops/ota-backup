import React from "react";
import { CreatorHeader } from "./CreatorHeader";
import { ChannelDescription } from "./ChannelDescription";


const CreatorInfo = ({channel}:any) => {
  const channelDescription = `Your ultimate destination for all things real estate! Whether you're a first-time homebuyer, an investor, or just someone fascinated by the world of property, we've got you covered. On this channel, we share expert tips, market insights, property tours, home renovation ideas, and interviews with top industry professionals. Our mission is to help you reach the real estate world with confidence, whether you're buying, selling, or simply exploring.

Subscribe to stay updated on the latest trends, property showcases, and insider strategies that will take your real estate knowledge to the next level!
Let's build your real estate dreams together!`;

  return (
    <div className=" bg-white border-t border-gray-300 px-5">
      <div className="max-w-full mx-auto">
      <h2 className="text-[18px] font-bold text-black bg-white  pt-4 mb-4">About Creator</h2>
      <CreatorHeader
          name={channel?.creator_name}
          subscribers={channel?.membership_count}
          videos={channel?.creator_video_count}
          channelsCount={channel?.creator_channel_count}
          avatarUrl={channel?.profile_picture}
        />
        <ChannelDescription channel={channel} />
      </div>
    </div>
  );
};

export default CreatorInfo;