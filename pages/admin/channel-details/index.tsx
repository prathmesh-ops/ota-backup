import { Button } from "@/components/ui/button";
import Image from "next/image";
import {
    Send,
    Video,
    EllipsisVertical,
    SquareCheck,
    Star,
    Check,
    Facebook,
    Twitter,
    Mail,
    MessageCircleMore,
    Copy,
    Play,
} from "lucide-react";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useState } from "react";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Search, MoreVertical } from "lucide-react";
import { AdminReviews } from "./AdminReviews";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

const dummyUsers = [
    {
        name: "John Doe",
        email: "john.doe@example.com",
        phone: "123-456-7890",
        address: "123 Main St, New York, NY",
        company: "TechCorp",
        plan: "Premium",
        status: "Active",
    },
    {
        name: "Jane Smith",
        email: "jane.smith@example.com",
        phone: "234-567-8901",
        address: "456 Elm St, Los Angeles, CA",
        company: "Innovatech",
        plan: "Standard",
        status: "Inactive",
    },
    {
        name: "Michael Johnson",
        email: "michael.johnson@example.com",
        phone: "345-678-9012",
        address: "789 Pine St, Chicago, IL",
        company: "StartUp Inc.",
        plan: "Basic",
        status: "Active",
    },
    {
        name: "Emily Davis",
        email: "emily.davis@example.com",
        phone: "456-789-0123",
        address: "101 Maple St, San Francisco, CA",
        company: "DesignWorks",
        plan: "Premium",
        status: "Active",
    },
];

interface ChannelDetailProps {
    handleOpenModal: (content: ReactNode) => void;
    handleCloseModal: () => void;
    channel: any;
}

interface ListingItem {
    id: number;
    title: string;
    creator: string;
    channel: string;
    type: string;
    views: number;
    comments: number;
    reviews: number;
    status: 'Active' | 'Deactivated';
    price?: string;
    featured?: boolean;
}

const listings: ListingItem[] = [
    {
        id: 1,
        title: 'Commercial Real Estate',
        creator: 'Jay Chettri',
        channel: 'Max Verstapen',
        type: 'Free',
        views: 0,
        comments: 0,
        reviews: 0,
        status: 'Deactivated',
        featured: true
    },
    {
        id: 2,
        title: 'Commercial Real Estate',
        creator: 'Jay Chettri',
        channel: 'Max Verstapen',
        type: 'Free',
        views: 120000,
        comments: 134,
        reviews: 134,
        status: 'Active'
    },
    {
        id: 3,
        title: 'Commercial Real Estate',
        creator: 'Jay Chettri',
        channel: 'Max Verstapen',
        type: 'Exclusive',
        views: 120000,
        comments: 134,
        reviews: 134,
        status: 'Active',
        price: '$60.99'
    }
];

const ChannleDetailPage = ({
    handleOpenModal,
    handleCloseModal,
    channel,
}: ChannelDetailProps) => {
    const router = useRouter();
    const { id } = router.query;
    const { channelDetail, refreshChannel, setChannelDetail, account_type } =
        useGlobal();
    const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(false);
    const [isDialogOpen, setIsDialogOpen] = useState(false);

    useEffect(() => {
        setChannelDetail(channel);
    }, [])

    // const fetchChannelDataCreator = async () => {
    //     try {
    //         const response = await Api.getChannelDetailsByIdForCreator(Number(id));
    //         if (response.status == true) {
    //             setChannelDetail(response.data);
    //             setLoading(false);
    //         }
    //     } catch (error) {

    //     }
    // };

    useEffect(() => {
        if (id && (account_type === ACCOUNT_TYPE?.CREATOR || account_type === ACCOUNT_TYPE?.WATCHER)) {
            setLoading(true);
            // fetchChannelDataCreator();
        }
    }, [id, refreshChannel, account_type]);

    const handleUpdateChannel = () => {
        // handleOpenModal(
        //     <CreateChannelPopUp
        //         closeIcon={handleCloseModal}
        //         updateState={true}
        //         channelData={channelDetail}
        //         channelId={id}
        //     />
        // );
        setIsPopoverOpen(false); // Close the Popover
    };

    const statusClasses: { [key: string]: string } = {
        public: "bg-green-100 text-green-600",
        private: "bg-purple-100 text-purple-600",
        hidden: "bg-gray-100 text-gray-600",
        exclusive: "bg-blue-100 text-blue-600",
    };

    useEffect(() => {
        if (typeof window !== "undefined") {
            tippy(`#channel-name-deatils`, {
                content: channelDetail?.name || "Channel Name",
                placement: "top",
                maxWidth: "none",
            });
        }
    }, [channelDetail]);

    if (loading) {
        return <ChannelDetailLoader />;
    }
    const unique_url = `https://dev-app.ontrackagent.com/channel/${id}`;


    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [users, setUsers] = useState(dummyUsers); // Using dummy data for now
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const [selectedUsers, setSelectedUsers] = useState<string[]>([]); // To track selected users

    // Dummy data for reviews
    const dummyReviews = [
        {
            id: 1,
            user_name: "John Doe",
            profile_picture: "https://via.placeholder.com/150",
            rating: 4.5,
            description: "Great product! Really loved it.",
            is_hidden: false,
            tags: ["Quality", "Value"],
        },
        {
            id: 2,
            user_name: "Jane Smith",
            profile_picture: "https://via.placeholder.com/150",
            rating: 3.0,
            description: "Good quality but a bit expensive.",
            is_hidden: true,
            tags: ["Price"],
        },
        {
            id: 3,
            user_name: "Alice Brown",
            profile_picture: "https://via.placeholder.com/150",
            rating: 5.0,
            description: "Absolutely perfect! Highly recommend.",
            is_hidden: false,
            tags: ["Perfect", "Highly Recommend"],
        },
    ];

    // Function to mimic fetching reviews (for demonstration)
    const fetchReviews = () => {
        
    };

    return (
        <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent text-white">
            <div className="flex items-center justify-between md:flex-nowrap flex-wrap-reverse gap-4 pb-5">
                {/* Left Section */}
                <div className="flex flex-row">
                    <div className="flex items-center">
                        <Image
                            src={
                                // channelDetail?.thumbnail_url ||
                                "https://plus.unsplash.com/premium_photo-1737392495759-2aace4708e48?q=80&w=1974&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
                            } // Fallback image
                            alt={`logo`}
                            width={92}
                            height={92}
                            priority
                            className="mr-4 rounded-lg border border-[#CFD8DC] w-[92px] h-[92px] object-cover"
                        />
                        <div className="flex flex-col ">
                            <div className="flex items-center flex-wrap">
                                <h3
                                    id="channel-name"
                                    className="text-2xl font-semibold truncate max-w-[300px] line-clamp-2"
                                >
                                    Channel Name
                                </h3>

                                <span
                                    className={`text-xs font-medium px-2 py-1 rounded-xl ml-3 text-center leading-3 ${statusClasses[
                                        (channelDetail?.privacy_type || "Public").toLowerCase()
                                    ]
                                        }`}
                                >
                                    private
                                </span>
                            </div>
                            <div className="flex space-x-2 text-sm mt-2 flex-wrap font-medium">
                                <p>{channelDetail?.video_count || 0} Videos</p>
                                <span className="text-[#999999]">|</span>
                                <p>{channelDetail?.members || 0} Members</p>
                                {/* <span className="text-[#999999]">|</span>
                                <p>{channelDetail?.views || 0} Views</p> */}
                                <span className="text-[#999999]">|</span>
                                <p>0 Revenue</p>
                            </div>
                            <p className="font-medium text-lg mt-2">
                                ${channelDetail?.membership_fee?.toFixed(2) || "0.00"}
                            </p>
                        </div>
                    </div>
                </div>
                {/* Right Section */}
                <div className="flex flex-col items-end h-full flex-grow space-y-4">
                    <div className="flex space-x-3 items-center">
                        {/* <Button
                variant="outline"
                className="bg-white hover:bg-none text-black w-14 cursor-pointer py-4 h-10"
                onClick={handleShareClick}
              >
                <Send className="" size={15} />
              </Button>
              <Button
                type="button"
                onClick={handleLiveVideo}
                className="flex items-center space-x-1 !px-4 !py-3 !h-fit"
              >
                <Video fill="white" height={15} width={15} />
                <span className="lg:block hidden">Live Video</span>
              </Button> */}
                        {/* <Button
                type="button"
                onClick={handleOpenVideoUploadModal}
                className="!px-4 !py-3 !h-fit"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-plus sm:!w-4 sm:!h-4 !w-5 !h-5"
                >
                  <path d="M5 12h14" />
                  <path d="M12 5v14" />
                </svg>{" "}
                <span className="lg:block hidden"> Upload Video </span>
              </Button> */}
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

            <div className="mx-auto relative bg-white pt-2 pb-4 rounded-lg">
                <Tabs defaultValue="videos" className="relative">
                    <div className="w-full px-4 border-b border-[#E5E7EB]">
                        <TabsList className="grid grid-cols-2 w-fit h-fit gap-3 pb-0">
                            <TabsTrigger value="videos" className="text-sm font-medium pb-2">
                                Videos
                            </TabsTrigger>
                            <TabsTrigger value="reviews" className="text-sm font-medium pb-2">
                                Reviews
                            </TabsTrigger>
                        </TabsList>
                    </div>
                    <TabsContent value="videos">
                        <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
                            <div className="relative w-full !h-[32px] flex items-center">
                                <Input
                                    type="text"
                                    placeholder="Search for video"
                                    className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3"
                                />
                                <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                                    <Search className="text-[#8A8A8A] w-3 h-4 " />
                                </div>
                            </div>
                            <Select>
                                <SelectTrigger className="w-[180px] bg-white !text-[#303030] !h-[32px]">
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="free">Free</SelectItem>
                                    <SelectItem value="exclusive">Exclusive</SelectItem>
                                    {/* <SelectItem value="live">Live Video</SelectItem> */}
                                    <SelectItem value="membership">Included In Membership</SelectItem>
                                </SelectContent>
                            </Select>
                            <Select>
                                <SelectTrigger className="w-[180px] bg-white !text-[#303030] !h-[32px]">
                                    <SelectValue placeholder="All Types" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Types</SelectItem>
                                    <SelectItem value="free">Free</SelectItem>
                                    <SelectItem value="exclusive">Exclusive</SelectItem>
                                    {/* <SelectItem value="live">Live Video</SelectItem> */}
                                    <SelectItem value="membership">Included In Membership</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="w-full p-4 pt-0">
                            <div className="rounded-[12px] border border-gray-200 overflow-hidden">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b text-[#6B7280] bg-[#F9FAFB]">
                                            <th className="text-left text-xs font-medium p-4">TITLE</th>
                                            <th className="text-left text-xs font-medium p-4">TYPE</th>
                                            {/* <th className="text-left text-xs font-medium p-4">VIEWS</th> */}
                                            <th className="text-left text-xs font-medium p-4">COMMENTS</th>
                                            <th className="text-left text-xs font-medium p-4">REVIEWS</th>
                                            <th className="text-left text-xs font-medium p-4">STATUS</th>
                                            <th className="text-left text-xs font-medium p-4">ACTIONS</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {listings.map((item) => (
                                            <tr key={item.id} className="border-b hover:bg-gray-50">
                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        {/* <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                                                            <Play className="w-6 h-6 text-gray-600" />
                                                        </div> */}
                                                        <div
                                                            //   onClick={() => handleClick(row.row)}
                                                            className={`flex flex-row items-start gap-4`}
                                                        >
                                                            <div className="!w-[100px]">
                                                                {/* {isLoading && (
                                                                <div className="flex justify-center items-center space-x-2">
                                                                <div className="w-8 h-8 border-4 border-t-4 border-blue-500 border-solid rounded-full animate-spin"></div>
                                                              </div>
                                                              )} */}
                                                                <Image
                                                                    width={100}
                                                                    height={50}
                                                                    // alt={row.getValue("title")}
                                                                    src={"https://joeferry.com/wp-content/plugins/video-thumbnails/default.jpg"}
                                                                    className="object-cover rounded-[6px] w-[100px] h-[62px] min-w-[100px] min-h-[62px]" alt={""}                                                                // onLoadingComplete={() => setIsLoading(false)}
                                                                />

                                                            </div>

                                                        </div>
                                                        <div>
                                                            <div className="font-semibold flex items-center gap-2 text-[#202020] text-sm">
                                                                {item.title}
                                                                {item.featured && (
                                                                    <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                                                                )}
                                                            </div>
                                                            <div className="text-xs font-medium text-[#202020] my-[2px]">
                                                                <span className="text-[#999999]"> Creator: </span> {item.creator}
                                                            </div>
                                                            <div className="text-xs font-medium text-[#202020]">
                                                                <span className="text-[#999999]"> Channel: </span> {item.channel}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="p-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-[#202020] text-sm font-medium">{item.type}</span>
                                                        {item.price && (
                                                            <span className="text-[#202020] text-sm font-medium">{item.price}</span>
                                                        )}
                                                    </div>
                                                </td>
                                                {/* <td className="p-4 text-[#202020] text-sm font-medium">{item.views.toLocaleString()}</td> */}
                                                <td className="p-4 text-[#202020] text-sm font-medium">{item.comments}</td>
                                                <td className="p-4 text-[#202020] text-sm font-medium">{item.reviews}</td>
                                                <td className="p-4 text-[#202020] text-sm font-medium">
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-[11px] ${item.status === 'Active'
                                                            ? 'bg-green-100 text-green-800'
                                                            : 'bg-gray-100 text-gray-800'
                                                            }`}
                                                    >
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td className="p-4">
                                                    <button className="p-1 hover:bg-gray-100 rounded">
                                                        <MoreVertical className="w-5 h-5 text-gray-600" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </TabsContent>
                    <TabsContent value="reviews">
                        {/* reviews card comes here */}
                        {dummyReviews.map((review) => (
                            <AdminReviews
                                key={review.id}
                                review={review}
                                getReviews={fetchReviews}
                            />
                        ))}
                    </TabsContent>
                </Tabs>
            </div>
        </div>
    );
};

export default ChannleDetailPage;
