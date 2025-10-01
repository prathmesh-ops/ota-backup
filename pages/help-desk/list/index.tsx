import { DataTable } from "@/components/videotable/dataTable";
import { columns } from "@/components/videotable/columns";
import type { Video } from "@/components/videotable/columns";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import React, { useCallback, useEffect, useRef, useState } from "react";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import Loader from "@/components/common/Loader";
import Image from "next/image";
import VideoUploadPopup from "@/components/channel/videoUpload";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGlobal } from "@/context/gloabl-context";
import { Search } from "lucide-react";
import Reviews from "./reviews";
import PlayListing from "@/components/playlist/playListing";
import DynamicHTML from "@/components/channel/dynamicHtml";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import SubscriberList from "@/components/channel/SubscriberList";
import { formatText, slugify } from "@/utils/text_utils";
import VideoCard from "@/components/cards-layout/VideoCard";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import ChannelDetail from "..";

const VideoList = ({
  handleOpenModal,
  handleCloseModal,
  channel,
  account_type = "",
}: any) => {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const { setRefreshChannel, refreshChannel, channelRefreshOnNotification } =
    useGlobal();

  const [limit] = useState(10);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [videosList, setVideosList] = useState<any[]>([]);
  const [statusSelected, setStatusSelected] = useState<any>(null);
  const [typeSelected, setTypeSelected] = useState<any>(null);
  const [allList, setAllList] = useState<any>({});
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const [memberCount, setMemberCount] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef(null);
  const [scrollLoading, setScrollLoading] = useState(false);
  const fetchAccountsList = async () => {
    try {
      const result = await Api.fetchSubscriberlList(channel?.id, 1, 10);

      if (result?.data?.subscribers && Array.isArray(result.data.subscribers)) {
        setMemberCount(result.data?.total);
      } else {
        console.error(
          "Invalid data format in fetchAccountslList: ",
          result.data
        );
        setLoading(false);
      }
    } catch (error) {

      setLoading(false);
    }
  };
  const {
    videos,
    loading: videoLoading,
    total: videoTotal,
    fetchMore: fetchMoreVideos,
    hasMore: videoHasMore,
    refetch: videoRefetch,
  } = useAccessTypeVideos({
    access_type:  "free",
    page,
    channel_id:channel?.id,
    status:statusSelected,
    search_key:searchQuery||""
  });

  const lastVideoElementRef = useCallback(
    (node: any) => {
      if (loading) return;
      //@ts-ignore
      if (observer.current) observer.current.disconnect();
      //@ts-ignore
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      //@ts-ignore
      if (node) observer.current.observe(node);
    },
    [loading, hasMore]
  );
  useEffect(() => {
    fetchAccountsList();
  }, [refreshChannel, channelRefreshOnNotification]);
  const handleSearch = (value: any) => {
    setPage(1);

    setSearchQuery(value || null);
    videoRefetch()
  };
  const handleOpenVideoUploadModal = () => {
    handleOpenModal(
      <VideoUploadPopup
        handleCloseModalVideo={handleCloseModal}
        pageNum={page}
      />
    );
  };
  const handleTypeSelect = (value: any) => {
    const selectedValue = value;
    if (selectedValue === "all") {
      setTypeSelected(null);

      videoRefetch()
    } else {
      setTypeSelected(value);
      videoRefetch();
    }
  };
  const handleSelecteSelect = (value: any) => {
    const selectedValue = value;
    if (selectedValue === "all") {
      setStatusSelected(null);

      videoRefetch()
    } else {
      setStatusSelected(value);
      videoRefetch()

    }
  };
  useEffect(() => {
    if (page > 1) {
      videoRefetch()

    }
  }, [page]);
  const rowVideoClick = (video: any) => {
    //

    router.push(
      {
        pathname: `/help-desk/video/${slugify(video.title,video.id)}`,
        query: {
          video_id: video?.id,
          video_name: video.title,

          // Add other relevant details as needed
        },
      },
      `/help-desk/video/${slugify(video.title,video.id)}`, // This is the URL that will be shown in the browser
      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
    );
  };

  const rowChannelClick = (video: any) => {
    router.push(
      {
        pathname: `/help-desk`,
        query: {
          channel_id: video.channel_id,
          channel_name: video.channel_name,
        },
      },
      `/help-desk`,
      { shallow: true }
    );
  };

  return (
    <div className="mx-auto relative bg-white  pt-2 rounded-lg  min-h-72">
      <Tabs defaultValue="account" className="relative">
        <div className="w-full px-4 border-b border-[#E5E7EB] overflow-x-auto">
          <TabsList className="grid grid-cols-5 w-fit h-fit gap-3 pb-0">
            <TabsTrigger value="account" className="text-sm font-medium pb-2">
              <div>Videos</div>
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="account">
          <div className="flex px-4 items-center justify-between w-full py-4 gap-2 sm:flex-nowrap flex-wrap">
            <div className="relative w-full !h-[32px] flex itwms-center">
              {/* Input Field */}
              <Input
                type="text"
                placeholder="Search for video"
                onChange={(event) => handleSearch(event.target.value)}
                className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3" // Added left padding for the icon
              />

              {/* Search Icon */}
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <Search className="text-[#8A8A8A] w-3 h-4 " />
              </div>
            </div>
            
           
          </div>
          {/* <div className="absolute border-2 top-[25px]"></div> */}
          {loading ? (
            <Loader />
          ) : videos?.length === 0 &&
          videoTotal === 0 &&
            !typeSelected &&
            !statusSelected ? (
            <div className="bg-white p-8 rounded-lg text-center h-[80.5vh] flex items-center justify-center flex-col">
              <Image
                src="/images/empty_model.png" // Replace with your image path
                alt="No Channels"
                objectFit="none"
                width={200}
                height={200}
              />
             
                <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
                  No Data found
                </h2>
            </div>
          ) : (
            <>
              {videos && Array.isArray(videos) ? (
                <div className="overflow-y-auto px-8">
                  <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 max-h-[1180px] overflow-y-auto no-scrollbar mb-[40px] pb-[5px]">
                    {videos?.map((video: any, index: any) => (
                      <div key={index} className=" cursor-pointer">
                        <VideoCard
                          video={video}
                          onRowVideoClick={() => rowVideoClick(video)}
                          onRowChannelClick={() => rowChannelClick(video)}
                        />
                      </div>
                    ))}
                  </div>
                  {scrollLoading && hasMore && (
                    <div className="flex justify-center py-4">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              ) : (
                <div>No data available</div>
              )}
              {videoTotal === 0 && (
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
                      No videos found.
                    </h2>
                  </div>
                </div>
              )}
            </>
          )}
        </TabsContent>
        <TabsContent value="members">
          <SubscriberList channel={channel} />
        </TabsContent>
        <TabsContent value="playList">
          <PlayListing channel={channel} />
        </TabsContent>
        <TabsContent value="about">
          {channel?.description?.length > 0 ? (
            <div className="text-black py-4 px-6 text-sm">
              <DynamicHTML htmlContent={channel?.description} />
            </div>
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
                  No Channel Description.
                </h2>
              </div>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};
export default VideoList;
