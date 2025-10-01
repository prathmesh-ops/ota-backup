import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useCallback, useEffect, ReactNode } from "react";
import { useRouter } from "next/router";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useGlobal } from "@/context/gloabl-context";
// import VideoList from "../video/list";      
import tippy from "tippy.js";
import ChannelDetailLoader from "@/components/skelton_loader/ChannelDetailLoader";

import Loader from "@/components/common/Loader";
import React, { useState } from "react";
import { EllipsisVertical } from "lucide-react";
import AdminChannelCard from "../admin-channel-card/AdminChannelCard";
import AdminVideoCard from "../admin-video-card/AdminVideoCard";




const WatcherDetails = () => {
    const router = useRouter();
    const { id } = router.query;
    const { channelDetail, refreshChannel, setChannelDetail, account_type } =
        useGlobal();
    const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    const handleUpdateChannel = () => {
        setIsPopoverOpen(false); // Close the Popover
    };

    if (loading) {
        return <ChannelDetailLoader />;
    }
    // const unique_url = `https://dev-app.ontrackagent.com/channel/${id}`;


    return (
        <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent">
            <div className="mx-auto relative bg-white rounded-lg">

                <div className="flex items-center justify-between md:flex-nowrap flex-wrap-reverse gap-4 p-4  border-b">
                    {/* Left Section */}
                    <div className="flex flex-row">
                        <div className="flex items-center">
                            <Image
                                src={
                                    // channelDetail?.thumbnail_url ||
                                    "https://plus.unsplash.com/premium_photo-1737392495759-2aace4708e48?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                                } // Fallback image
                                alt={`logo`}
                                width={114}
                                height={114}
                                priority
                                className="mr-4 rounded-full border border-[#CFD8DC] w-[114px] h-[114px] object-cover"
                            />
                            <div className="flex flex-col">
                                <div className="flex items-center">
                                    <h3
                                        id="channel-name"
                                        className="text-2xl font-semibold truncate max-w-[300px] line-clamp-2"
                                    >
                                        Channel Name
                                    </h3>

                                    <span
                                        className={`text-xs font-medium px-2 py-1 rounded-xl ml-3 text-center leading-3 bg-purple-100 text-purple-600`}
                                    >
                                        Watcher
                                    </span>
                                </div>
                                <div className="flex gap-2 text-base mt-2 flex-wrap font-medium">
                                    <p>{channelDetail?.video_count || 0} Videos</p>
                                    <span className="text-[#999999]">|</span>
                                    <p>{channelDetail?.members || 0} Members</p>
                                    {/* <span className="text-[#999999]">|</span>
                                    <p>{channelDetail?.views || 0} Views</p> */}
                                    <span className="text-[#999999]">|</span>
                                    <p>0 Revenue</p>
                                </div>
                                <p className="font-medium text-base mt-2">
                                    naruto@gmail.com
                                </p>
                            </div>
                        </div>
                    </div>
                    {/* Right Section */}
                    <div className="flex flex-col items-end h-full flex-grow space-y-4">
                        <div className="flex space-x-3 items-center">

                            <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                                <PopoverTrigger asChild>
                                    <div className="cursor-pointer">
                                        <EllipsisVertical />
                                    </div>
                                </PopoverTrigger>
                                <PopoverContent
                                    className="w-36 bg-white p-2 rounded-lg shadow-md"
                                    align="end"
                                    sideOffset={10}
                                >
                                    <div>
                                        <div
                                            className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md"
                                            onClick={handleUpdateChannel}
                                        >
                                            Edit Channel
                                        </div>
                                        <div
                                            className="text-sm hover:bg-gray-100 p-2 rounded-md cursor-pointer"
                                            onClick={() => setIsDialogOpen(true)}
                                        >
                                            Hide Channel
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        </div>
                        <div className="sm:flex flex-wrap hidden gap-2 mt-auto">
                            {channelDetail?.tags?.filter((tag: any) => tag.trim() !== "")
                                .length > 0 &&
                                channelDetail?.tags
                                    .filter((tag: any) => tag.trim() !== "")
                                    .map((tag: any, index: any) => (
                                        <span
                                            key={index}
                                            className="text-[#C0C0C0] bg-[#393939] font-normal px-2 py-1 rounded-xl text-xs"
                                        >
                                            {tag}
                                        </span>
                                    ))}
                        </div>
                    </div>

                </div>
                <div className="sm:px-8 px-4 mt-6 mb-10">
                    <h1 className="text-2xl font-bold mb-4">Subscribed Channels</h1>
                    <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {/* {dummyChannels.map((channel) => (
                            <AdminChannelCard key={channel.id} channel={channel} />
                        ))} */}
                    </div>
                </div>

                <div className="sm:px-8 px-4 mt-6 mb-10">
                    <h1 className="text-2xl font-bold mb-4">Exclusive Videos</h1>
                    <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-10">
                        {/* {dummyVideos.map((video) => (
                            <AdminVideoCard
                                key={video.id}
                                video={video}
                                isPrice={true}
                                onRowVideoClick={() => }
                                onRowChannelClick={() => }
                                onRowCreatorClick={() => }
                            />
                        ))} */}
                    </div>
                </div>

            </div>
        </div>
    );
};

export default WatcherDetails;
