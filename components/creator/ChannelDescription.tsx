import React from "react";
import DynamicHTML from "../channel/dynamicHtml";

interface ChannelDescriptionProps {
  channel: any;
  }
  
  export  const ChannelDescription=({ channel }: ChannelDescriptionProps)=> {
    return (
      <div className=" bg-white rounded-lg shadow-sm animate-scale-in text-black py-3">
        <p className="text-youtube-gray leading-relaxed whitespace-pre-wrap text-sm"><DynamicHTML htmlContent={channel?.bio} /></p>
      </div>
    );
  }
