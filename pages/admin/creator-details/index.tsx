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
import { Facebook, Instagram, Youtube, BookText as TikTok, ChevronDown, Clock, Users, PlayCircle, DollarSign } from 'lucide-react';



const dummyChannels = [
    {
        id: 1,
        creator_id: 101,
        name: "Tech Insights",
        description: "Exploring the latest trends in technology.",
        membership_fee: 9.99,
        privacy_type: "public",
        allow_reviews: true,
        publish_reviews: true,
        tags: ["Tech", "AI", "Cloud"],
        thumbnail_url: "https://picsum.photos/300/200?random=1",
        views: 2500,
        revenue: 1200,
        unique_url: "/channel/tech-insights",
        is_unlisted: false,
        created_at: "2024-01-05T10:30:00Z",
        updated_at: "2024-01-06T14:45:00Z",
        video_count: "30",
        category: "Technology",
        rating: 4.7,
        average_rating: 4.5,
    },
    {
        id: 2,
        creator_id: 102,
        name: "React Mastery",
        description: "Advanced React tutorials and best practices.",
        membership_fee: 14.99,
        privacy_type: "private",
        allow_reviews: true,
        publish_reviews: true,
        tags: ["React", "JavaScript", "Frontend"],
        thumbnail_url: "https://picsum.photos/300/200?random=2",
        views: 1800,
        revenue: 900,
        unique_url: "/channel/react-mastery",
        is_unlisted: false,
        created_at: "2024-01-07T11:15:00Z",
        updated_at: "2024-01-08T16:20:00Z",
        video_count: "40",
        category: "Programming",
        rating: 4.8,
        average_rating: 4.6,
    },
    {
        id: 3,
        creator_id: 103,
        name: "Next.js Hub",
        description: "Learn how to build powerful web apps with Next.js.",
        membership_fee: 19.99,
        privacy_type: "public",
        allow_reviews: true,
        publish_reviews: true,
        tags: ["Next.js", "SSR", "SEO"],
        thumbnail_url: "https://picsum.photos/300/200?random=3",
        views: 3200,
        revenue: 1500,
        unique_url: "/channel/nextjs-hub",
        is_unlisted: false,
        created_at: "2024-01-09T12:45:00Z",
        updated_at: "2024-01-10T17:30:00Z",
        video_count: "50",
        category: "Web Development",
        rating: 4.9,
        average_rating: 4.7,
    },
];

const dummyVideos = [
    {
        id: 1,
        title: "Introduction to React Hooks",
        description: "Learn how React Hooks work and improve your functional components.",
        thumbnail_url: "https://picsum.photos/400/300?random=1",
        duration: "12:30",
        views: 1500,
        price: 10,
        access_type: "public",
        is_featured: true,
        category_id: [1, 2],
        created_at: "2024-01-05T10:30:00Z",
        updated_at: "2024-01-06T14:45:00Z",
        creator_name: "John Doe",
        creator_profile_picture: "https://picsum.photos/100/100?random=1",
        channel_id: 1,
        channel_name: "Tech Insights",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=2",
        mux_gif_url: "https://picsum.photos/400/300?random=3",
        video_creator_id: "123",
        privacy_type: "public",
    },
    {
        id: 2,
        title: "Mastering Next.js Performance",
        description: "Optimize your Next.js applications for better performance.",
        thumbnail_url: "https://picsum.photos/400/300?random=4",
        duration: "15:45",
        views: 2300,
        price: 15,
        access_type: "private",
        is_featured: false,
        category_id: [3, 4],
        created_at: "2024-01-07T12:15:00Z",
        updated_at: "2024-01-08T16:20:00Z",
        creator_name: "Jane Smith",
        creator_profile_picture: "https://picsum.photos/100/100?random=2",
        channel_id: 2,
        channel_name: "React Mastery",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=5",
        mux_gif_url: "https://picsum.photos/400/300?random=6",
        video_creator_id: "456",
        privacy_type: "private",
    },
    {
        id: 3,
        title: "Next.js for Beginners",
        description: "A beginner-friendly guide to building apps with Next.js.",
        thumbnail_url: "https://picsum.photos/400/300?random=7",
        duration: "18:00",
        views: 3100,
        price: 12,
        access_type: "public",
        is_featured: true,
        category_id: [5, 6],
        created_at: "2024-01-09T14:30:00Z",
        updated_at: "2024-01-10T18:40:00Z",
        creator_name: "Michael Brown",
        creator_profile_picture: "https://picsum.photos/100/100?random=3",
        channel_id: 3,
        channel_name: "Next.js Hub",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=8",
        mux_gif_url: "https://picsum.photos/400/300?random=9",
        video_creator_id: "789",
        privacy_type: "public",
    },
    {
        id: 3,
        title: "Next.js for Beginners",
        description: "A beginner-friendly guide to building apps with Next.js.",
        thumbnail_url: "https://picsum.photos/400/300?random=7",
        duration: "18:00",
        views: 3100,
        price: 12,
        access_type: "public",
        is_featured: true,
        category_id: [5, 6],
        created_at: "2024-01-09T14:30:00Z",
        updated_at: "2024-01-10T18:40:00Z",
        creator_name: "Michael Brown",
        creator_profile_picture: "https://picsum.photos/100/100?random=3",
        channel_id: 3,
        channel_name: "Next.js Hub",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=8",
        mux_gif_url: "https://picsum.photos/400/300?random=9",
        video_creator_id: "789",
        privacy_type: "public",
    },
    {
        id: 3,
        title: "Next.js for Beginners",
        description: "A beginner-friendly guide to building apps with Next.js.",
        thumbnail_url: "https://picsum.photos/400/300?random=7",
        duration: "18:00",
        views: 3100,
        price: 12,
        access_type: "public",
        is_featured: true,
        category_id: [5, 6],
        created_at: "2024-01-09T14:30:00Z",
        updated_at: "2024-01-10T18:40:00Z",
        creator_name: "Michael Brown",
        creator_profile_picture: "https://picsum.photos/100/100?random=3",
        channel_id: 3,
        channel_name: "Next.js Hub",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=8",
        mux_gif_url: "https://picsum.photos/400/300?random=9",
        video_creator_id: "789",
        privacy_type: "public",
    },
    {
        id: 3,
        title: "Next.js for Beginners",
        description: "A beginner-friendly guide to building apps with Next.js.",
        thumbnail_url: "https://picsum.photos/400/300?random=7",
        duration: "18:00",
        views: 3100,
        price: 12,
        access_type: "public",
        is_featured: true,
        category_id: [5, 6],
        created_at: "2024-01-09T14:30:00Z",
        updated_at: "2024-01-10T18:40:00Z",
        creator_name: "Michael Brown",
        creator_profile_picture: "https://picsum.photos/100/100?random=3",
        channel_id: 3,
        channel_name: "Next.js Hub",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=8",
        mux_gif_url: "https://picsum.photos/400/300?random=9",
        video_creator_id: "789",
        privacy_type: "public",
    },
    {
        id: 3,
        title: "Next.js for Beginners",
        description: "A beginner-friendly guide to building apps with Next.js.",
        thumbnail_url: "https://picsum.photos/400/300?random=7",
        duration: "18:00",
        views: 3100,
        price: 12,
        access_type: "public",
        is_featured: true,
        category_id: [5, 6],
        created_at: "2024-01-09T14:30:00Z",
        updated_at: "2024-01-10T18:40:00Z",
        creator_name: "Michael Brown",
        creator_profile_picture: "https://picsum.photos/100/100?random=3",
        channel_id: 3,
        channel_name: "Next.js Hub",
        mux_playback_url: "",
        mux_thumbnail_url: "https://picsum.photos/400/300?random=8",
        mux_gif_url: "https://picsum.photos/400/300?random=9",
        video_creator_id: "789",
        privacy_type: "public",
    },
];


const CreatorDetails = () => {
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
                        <div className="sm:flex flex-wrap  gap-x-2 mt-auto">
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
                <div className="flex items-center justify-between md:flex-nowrap flex-wrap-reverse gap-4  border-b border-gray-200 sm:p-8 p-4">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-10 text-sm">
                        <div>
                            <h3 className="text-gray-500 font-medium">EMAIL</h3>
                            <p className="text-gray-700">naruto@gmail.com</p>
                        </div>
                        <div>
                            <h3 className="text-gray-500 font-medium">PHONE</h3>
                            <p className="text-gray-700">naruto@gmail.com</p>
                        </div>
                        <div>
                            <h3 className="text-gray-500 font-medium">ADDRESS</h3>
                            <p className="text-gray-700">naruto@gmail.com</p>
                        </div>
                        <div>
                            <h3 className="text-gray-500 font-medium">COMPANY</h3>
                            <p className="text-gray-700">naruto@gmail.com</p>
                        </div>
                        <div>
                            <h3 className="text-gray-500 font-medium">PLAN</h3>
                            <p className="text-gray-700">naruto@gmail.com</p>
                        </div>
                    </div>

                    <div className="flex gap-4 ">
                        <a href="#" className="text-blue-600 hover:text-blue-700">
                            <Facebook size={24} />
                        </a>
                        <a href="#" className="text-pink-600 hover:text-pink-700">
                            <Instagram size={24} />
                        </a>
                        <a href="#" className="text-black hover:text-gray-800">
                            <TikTok size={24} />
                        </a>
                        <a href="#" className="text-red-600 hover:text-red-700">
                            <Youtube size={24} />
                        </a>
                    </div>
                </div>
                {/* About Section */}
                <div className="space-y-4 border-b border-gray-200 sm:p-8 p-4">
                    <h2 className="font-medium text-gray-900">ABOUT</h2>
                    <p className="text-gray-600 leading-relaxed">
                        Your ultimate destination for all things real estate! Whether you're a first-time homebuyer, an investor, or just someone fascinated by the world of property, we've got you covered! On this channel, we share expert tips, market insights, property tours, home renovation ideas, and interviews with top industry professionals. Our mission is to help you navigate the real estate world with confidence, whether you're buying, selling, or simply exploring.
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        Subscribe to stay updated on the latest trends, property showcases, and insider strategies that will take your real estate knowledge to the next level!
                    </p>
                    <p className="text-gray-600 leading-relaxed">
                        Let's build your real estate dreams together! Your ultimate destination for all things real estate! Whether you're a first-time homebuyer, an investor, or just someone fascinated
                    </p>
                </div>

                {/* Creator Name */}
                <h1 className="text-2xl font-bold text-gray-900 sm:p-8 p-4 sm:pb-0 pb-0">Ron Zensky</h1>

                {/* Filter Controls */}
                <div className="flex gap-4 sm:px-8 p-4 sm:pb-4">
                    <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-md border border-gray-200">
                        <Clock size={16} className="text-gray-500" />
                        Last 30 days
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-md border border-gray-200">
                        All Channels
                        <ChevronDown size={16} className="text-gray-500" />
                    </button>
                </div>
                <div className=" sm:p-8 p-4 sm:pt-0 pt-0">
                    <div className="bg-white rounded-xl py-3 px-3 border border-gray-200 flex md:flex-row flex-col">
                        <div className="grid md:grid-cols-5 grid-cols-2 w-full ">
                            {[
                                { title: "Total Revenue", value: "$1000" },
                                { title: "Memberships Revenue", value: "$500" },
                                { title: "Products Revenue", value: "$300" },
                                { title: "Memberships Sold", value: "250" },
                                { title: "Products Sold", value: "150" },
                            ].map((item, index) => (
                                <div
                                    key={index}
                                    className={`py-2 px-3 ${index < 5 ? "sm:border-r border-gray-200" : ""
                                        }`}
                                >
                                    <h3 className="text-[#303030] text-[13px] font-medium mb-1">
                                        {item.title}
                                    </h3>
                                    <p className="text-[13px] font-bold">{item.value}</p>
                                </div>
                            ))}
                        </div>

                      
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CreatorDetails;
