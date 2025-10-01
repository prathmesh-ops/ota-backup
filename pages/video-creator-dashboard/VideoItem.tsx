//@ts-nocheck
/* eslint-disable */
import React from 'react';


export interface Video {
    id: string;
    title: string;
    duration: string;
    channel: string;
    views: string;
    thumbnail: string;
  }
  
  export interface VideoItemProps {
    video: Video;
    onPlay?: (videoId: string) => void;
  }

export default function VideoItem({ video, onPlay }: VideoItemProps) {
    return (
        <div className="flex items-center flex-wrap gap-4 p-2 border border-[#E8E8E8] hover:bg-gray-50 rounded-xl transition-colors relative">
            <div className="relative sm:w-[70px] w-full sm:h-12 h-44 flex-shrink-0 sm:order-1">
                <img
                    // src={video.thumbnail}
                    src="https://plus.unsplash.com/premium_photo-1661486936192-863d1b291e1b?q=80&w=1932&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                    alt={video?.title}
                    className="w-full h-full object-cover rounded-lg"
                />
            </div>

            <div className="flex-grow min-w-0 sm:order-2 order-2">
                <h3 className="font-semibold text-sm mb-1 w-3/4 line-clamp-1" title={video?.title}>
                    {video?.title}
                </h3>
                <div className="flex items-center gap-2 text-xs">
                    <span className='text-[#4B5563'>{video?.duration}</span>
                    <span>|</span>
                    <span> <span className='text-[#4B5563] font-normal'> Channel: </span> {video?.channel}</span>
                </div>
            </div>

            <div className="flex items-center gap-4 flex-shrink-0 sm:order-3 order-3">
                {/* <span className="text-sm font-semibold whitespace-nowrap pr-6">
                    {video?.views} Views
                </span> */}
                <button
                    onClick={() => onPlay?.(video?.id)}
                    className="sm:w-8 sm:h-8 w-10 h-10 rounded-full bg-[#D6193F] flex items-center justify-center text-white hover:bg-[#B81535] transition-colors sm:static absolute 
                    top-20 left-1/2 transform -translate-x-1/2 cursor-not-allowed"
                    aria-label="Play video"
                >
                    <svg
                        className="w-4 h-4"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                    >
                        <path d="M8 5v14l11-7z" />
                    </svg>
                </button>
            </div>
        </div>
    );
}