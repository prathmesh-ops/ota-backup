import { Button } from "@/components/ui/button";
import Image from "next/image";
import React, { useCallback, useEffect, useState } from "react";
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
import { EllipsisVertical } from "lucide-react";
import AdminChannelCard from "../../admin-channel-card/AdminChannelCard";
import AdminVideoCard from "../../admin-video-card/AdminVideoCard";
import Api from "@/services/ApiServices";
import { useParams } from "next/navigation";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import WatcherProfile from "@/pages/watcher-profile";

const WatcherDetails = ({ searchKey = "" }) => {
  const router = useRouter();
  const { id } = router.query; // Get query parameter using Next.js router

  const { channelDetail, refreshChannel, setChannelDetail, account_type } =
    useGlobal();
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [watcher, setWatcher] = useState<any>(null);
  const [visibleChannels, setVisibleChannels] = useState<number>(8);
  const [visibleVideos, setVisibleVideos] = useState<number>(8);
  const [channels, setChannels] = useState([]);
  const [error, setError] = useState<string | null>(null);
  const [videos, setVideos] = useState([]);
  const [isPopoverOpenProfile, setIsPopoverOpenProfile] = useState<boolean>(false);

  const handleUpdateChannel = () => {
    setIsPopoverOpenProfile(true);
  };

  const fetchWatcherDetails = async () => {
    if (!id) return; // Prevent API call if id is not available

    try {
      const result = await Api.fetchWatcherDetails(Number(id));

      if (result.status) {
        setWatcher(result.data);
      } else {
        setWatcher(null);
      }
    } catch (error) {
      setWatcher(null);

    }
  };

  useEffect(() => {
    if (!id) return;

    const fetchChannels = async () => {
      try {
        setLoading(true);

        const response = await Api.fetchWatcherDetailsChannels({
          id: Number(id),
          page: 1,
          limit: 10,
        });

        if (response.status) {
          setChannels(response.data);
          setError(null);
        } else {
          setError("Failed to fetch channels");
        }
      } catch (err) {
        setError("An error occurred while fetching data.");
      } finally {
        setLoading(false);
      }
    };

    fetchChannels();
  }, [id]);

  useEffect(() => {
    if (!id) return;
    fetchWatcherDetails();
  }, [id]);

  useEffect(() => {
    const fetchVideos = async () => {
      try {
        setLoading(true);

        const response = await Api.fetchWatcherDetailsVideos({
          id: Number(id),
          page: 1,
          limit: 10,
        });

        if (response.status) {
          setVideos(response.data.videos);

          setError(null);
        } else {
          setError("Failed to fetch Videos");
        }
      } catch (err) {
        setError("An error occurred while fetching data.");
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchVideos();
    }
  }, [id]);

  // Handle loading state
  if (loading) return <ChannelDetailLoader />;

  // Handle error state
  if (error) return <p>{error}</p>;

  // Function to handle "View More" button click
  const handleViewMoreChannels = () => {
    setVisibleChannels((prev) => prev + 8);
  };

  // Function to handle "Show Less" button click
  const handleShowLessChannels = () => {
    setVisibleChannels(8);
  };

  // Function to handle "View More" button click
  const handleViewMoreVideos = () => {
    setVisibleVideos((prev) => prev + 8);
  };

  // Function to handle "Show Less" button click
  const handleShowLessVideos = () => {
    setVisibleVideos(8);
  };

  return (
    <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent">
      <div className="mx-auto relative bg-white rounded-lg">
        {/* Header Section (unchanged) */}
        <div className="flex justify-between md:flex-nowrap flex-wrap-reverse gap-4 p-4 border-b">
          {/* Left Section */}
          <div className="flex flex-row">
            <div className="flex sm:flex-row flex-col sm:mt-0 items-center gap-4">
              <Image
                src={
                  watcher?.user_profile?.profile_picture ||
                  `https://api.dicebear.com/6.x/initials/svg?seed=${watcher?.name}`
                }
                alt="Profile picture"
                width={114}
                height={114}
                priority
                unoptimized
                className="rounded-full border border-[#CFD8DC] w-[114px] h-[114px] object-cover"
              />
              <div className="flex flex-col">
                <div className="flex items-center sm:justify-start justify-center sm:text-left text-center">
                  <h3
                    id="channel-name"
                    className="text-2xl sm:text-left text-center font-semibold text-ellipsis line-clamp-1"
                  >
                    {watcher?.name || "Channel Name"}
                  </h3>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-xl ml-3 sm:text-left text-center leading-3 bg-purple-100 text-purple-600`}
                  >
                    {watcher?.account_type || "Watcher"}
                  </span>
                </div>
                <div className="flex gap-2 justify-start text-base mt-2 flex-wrap font-medium">
                  {/* <p>{channelDetail?.video_count || 0} Videos</p> */}
                  {/* <span className="text-[#999999]">|</span> */}
                  <p>
                    {watcher?.subscribed_channel_count || 0} Subscribed Channels
                  </p>
                  <span className="text-[#999999]">|</span>
                  <p>{watcher?.video_purchase_count || 0} Exclusive Videos</p>
                  {/* <span className="text-[#999999]">|</span>
                                    <p>0 Purchased Products/Bundles</p> */}
                </div>
                <p className="font-medium sm:text-left text-center text-base mt-2">
                  {watcher?.email || ""}
                </p>
              </div>
            </div>
          </div>
          {/* Right Section (unchanged) */}
          <div className="flex flex-col items-end h-full flex-grow space-y-4 mt-2">
            <div className="flex space-x-3 items-center">
              <span
                className={`text-xs font-medium px-3 py-[6px] rounded-full ml-3 text-center leading-3 bg-[#D8F5E9] text-[#0C5132]`}
              >
                {watcher?.status || "Active"}
              </span>
              <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                <PopoverTrigger asChild>
                   <div className="cursor-pointer">
                    <EllipsisVertical />
                  </div> 
                </PopoverTrigger>
                <PopoverContent
                  className="w-full bg-white p-2 rounded-lg shadow-md"
                  align="end"
                  sideOffset={10}
                >
                  <div>
                    <div
                      className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md"
                      onClick={handleUpdateChannel}
                    >
                      Edit Watcher Details
                    </div>
                    <div
                      className="text-sm hover:bg-gray-100 p-2 rounded-md cursor-pointer"
                      // onClick={() => setIsDialogOpen(true)}
                    >
                      Deactivate Watcher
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

        {/* Subscribed Channels Section */}
        <div className="sm:px-8 px-4 mt-6 mb-10">
          <h1 className="text-2xl font-bold mb-4">Subscribed Channels</h1>

          {loading ? (
            <div className="text-center text-gray-500 mt-6">Loading...</div>
          ) : error ? (
            <div className="text-center text-red-500 mt-6">{error}</div>
          ) : channels.length > 0 ? (
            <>
              <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {channels
                  .slice(0, visibleChannels) // Display only the first `visibleChannels` channels
                  .map((channel: any) => (
                    <AdminChannelCard key={channel.id} channel={channel} />
                  ))}
              </div>

              {/* "View More" or "Show Less" Button */}
              {visibleChannels < channels.length ? (
                <div className="flex justify-center mt-6">
                  <Button
                    onClick={handleViewMoreChannels}
                    className="bg-white text-black border border-[#D1D5DB] px-4 py-2 rounded-lg hover:bg-white"
                  >
                    View More
                  </Button>
                </div>
              ) : visibleChannels > 8 ? (
                <div className="flex justify-center mt-6">
                  <Button
                    onClick={handleShowLessChannels}
                    className="bg-white text-black border border-[#D1D5DB] px-4 py-2 rounded-lg hover:bg-white"
                  >
                    Show Less
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="w-full">
              <div className="bg-white p-8 rounded-lg text-center h-[80.5vh] flex items-center justify-center w-full flex-col">
                <Image
                  src="/images/empty_model.png" // Replace with your image path
                  alt="No Channels"
                  objectFit="none"
                  width={200}
                  height={200}
                />
                <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
                  No Subscribed Channels.
                </h2>
              </div>
            </div>
          )}
        </div>

        {/* Exclusive Videos Section (unchanged) */}
        <div className="sm:px-8 px-4 mt-6 mb-10">
          <h1 className="text-2xl font-bold mb-4">Exclusive Videos</h1>
          {videos.length > 0 ? (
            <>
              <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 pb-10">
                {videos
                  .slice(0, visibleVideos) // Display only the first `visibleVideos`
                  .map((video: any) => (
                    <AdminVideoCard
                      key={video.id}
                      video={video}
                      isPrice={true}
                      onRowVideoClick={() => console.log('first')}
                      onRowChannelClick={() => console.log('first')}
                      onRowCreatorClick={() => console.log('first')}
                    />
                  ))}
              </div>
              {/* "View More" or "Show Less" Button */}
              {visibleVideos < videos.length ? (
                <div className="flex justify-center">
                  <Button
                    onClick={handleViewMoreVideos}
                    className="bg-white text-black border border-[#D1D5DB] px-4 py-2 rounded-lg hover:bg-white mb-6"
                  >
                    View More
                  </Button>
                </div>
              ) : visibleVideos > 8 ? (
                <div className="flex justify-center">
                  <Button
                    onClick={handleShowLessVideos}
                    className="bg-white text-black border border-[#D1D5DB] px-4 py-2 rounded-lg hover:bg-white mb-6"
                  >
                    Show Less
                  </Button>
                </div>
              ) : null}
            </>
          ) : (
            <div className="w-full">
              <div className="bg-white p-8 rounded-lg text-center h-[80.5vh] flex items-center justify-center w-full flex-col">
                <Image
                  src="/images/empty_model.png" // Replace with your image path
                  alt="No Channels"
                  objectFit="none"
                  width={200}
                  height={200}
                />
                <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
                  No Exclusive Videos.
                </h2>
              </div>
            </div>
          )}
        </div>
      </div>
      <Dialog open={isPopoverOpenProfile} onOpenChange={()=>setIsPopoverOpenProfile(false)}>
        <DialogContent className="max-w-[1000px] w-full p-0">
          <DialogHeader className="p-6 pb-0 -mb-14">
            <DialogTitle className="text-2xl font-medium">
              Profile Details
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Update watcher profile information below
            </DialogDescription>
          </DialogHeader>
          <div className="">
            <div className="w-full bg-white rounded-lg">
              
              <WatcherProfile watcher={watcher} onBack={()=>setIsPopoverOpenProfile(false)}/>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WatcherDetails;
