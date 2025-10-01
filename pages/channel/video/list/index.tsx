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

const VideoList = ({
  handleOpenModal,
  handleCloseModal,
  channel,
  account_type = "",
}: any) => {
  const router = useRouter();
  const { id } = router.query;
  const [page, setPage] = useState(1);
  const { setRefreshChannel, refreshChannel,channelRefreshOnNotification } = useGlobal();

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
  const [memberCount,setMemberCount]=useState(0)
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef(null);
  const [scrollLoading, setScrollLoading] = useState(false);
  const fetchAccountsList = async () => {
    try {
      const result = await Api.fetchSubscriberlList(
        channel.id,
        1,
        10,
      );

      if (result?.data?.subscribers && Array.isArray(result.data.subscribers)) {
        setMemberCount(result.data?.total)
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
  const fetchVideos = async (
    search_key?: any,
    pageNum = 1,
    statusKey?: any,
    typeKey?: any,
    append = false
  ) => {
    if (append) {
      setScrollLoading(true);
    } else {
      setLoading(true);
    }

    try {
      const response = await Api.getVideoList({
        page: pageNum,
        limit: limit,
        search_key: search_key || "",
        statusKey,
        typeKey,
        channel_id: channel.id,
      });

      if (response.status) {
        const data = response.data.data.videos;
        
        if (append) {
          setAllList((prev: any) => ({ ...prev, ...response.data.data }));
          setVideosList((prev) => [...prev, ...data]);
          setVideosList((prevData) => {
            const uniqueChannels: any = new Set(
              [...prevData, ...data].map((channel) => channel.id)
            );
            return [...uniqueChannels].map(
              (id) =>
                prevData.find((channel) => channel.id === id) ||
                data.find((channel: any) => channel.id === id)
            );
          });
          setRefreshChannel(true);
        } else {
          setVideosList(data);
        }

        setHasMore(data.length >= limit);
        setPage(pageNum);
      } else {
        if (!append) {
          setVideosList([]);
        }
        setHasMore(false);
      }
    } catch (error) {

      if (!append) {
        setVideosList([]);
      }
      setHasMore(false);
    } finally {
      setLoading(false);
      setScrollLoading(false);
    }
  };
  useEffect(() => {
    if (videosList.length > 0) {
      videosList.forEach((videoData) => {
        router.prefetch(`/channel/${slugify(channel.name,channel.id)}/video/${slugify(videoData?.title,videoData?.id)}`);
      });
    }
  }, [videosList]);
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
    fetchVideos();
    fetchAccountsList()
  }, [refreshChannel,channelRefreshOnNotification]);
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchVideos(searchQuery);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      fetchVideos();
    }
  }, [searchQuery]); // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearch = (value: any) => {
    setPage(1);

    setSearchQuery(value || null);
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

      fetchVideos(searchQuery, 1, statusSelected, "");
    } else {
      setTypeSelected(value);
      fetchVideos(searchQuery, 1, statusSelected, selectedValue);
    }
  };
  const handleSelecteSelect = (value: any) => {
    const selectedValue = value;
    if (selectedValue === "all") {
      setStatusSelected(null);

      fetchVideos(searchQuery, 1, "", typeSelected);
    } else {
      setStatusSelected(value);
      fetchVideos(searchQuery, 1, selectedValue, typeSelected);
    }
  };
  useEffect(() => {
    if (page > 1) {
      fetchVideos(searchQuery, page, statusSelected, typeSelected, true);
    }
  }, [page]);
  return (
    <div className="mx-auto relative bg-white  pt-2 rounded-lg  min-h-72">
      <Tabs defaultValue="account" className="relative">
        <div className="w-full px-4 border-b border-[#E5E7EB] overflow-x-auto">
          <TabsList className="grid grid-cols-5 w-fit h-fit gap-3 pb-0">
            <TabsTrigger value="account" className="text-sm font-medium pb-2">
              <div>Videos</div>
            </TabsTrigger>
            <TabsTrigger value="playList" className="text-sm font-medium pb-2">
              Playlists
            </TabsTrigger>
            {account_type !== ACCOUNT_TYPE?.ADMIN && (
              <TabsTrigger value="about" className="text-sm font-medium pb-2">
                About
              </TabsTrigger>
            )}
            <TabsTrigger value="reviews" className="text-sm font-medium pb-2">
              Reviews
            </TabsTrigger>
            {(account_type === ACCOUNT_TYPE?.CREATOR || account_type === ACCOUNT_TYPE?.ADMIN ) && (
              <TabsTrigger value="members" className="text-sm font-medium pb-2">
                Members ({memberCount})
              </TabsTrigger>
            )}
          </TabsList>
        </div>
        <TabsContent value="account">
          <div className="flex px-4 items-center justify-between w-full py-4 gap-2 sm:flex-nowrap flex-wrap">
            <div className="relative w-full !h-[32px] flex itwms-center">
              {/* Input Field */}
              <Input
                type="text"
                placeholder="Search for video"
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3" // Added left padding for the icon
              />

              {/* Search Icon */}
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <Search className="text-[#8A8A8A] w-3 h-4 " />
              </div>
            </div>
            <Select onValueChange={handleTypeSelect}>
              <SelectTrigger className="sm:w-[180px] w-full bg-white !text-[#303030] !h-[32px]">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="exclusive">Exclusive</SelectItem>
                {/* <SelectItem value="live">Live Video</SelectItem> */}
                <SelectItem value="membership">
                  Included In Membership
                </SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="all" onValueChange={handleSelecteSelect}>
              <SelectTrigger className="sm:w-[180px] w-full bg-white !text-[#303030] !h-[32px]">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* <div className="absolute border-2 top-[25px]"></div> */}
          {loading ? (
            <Loader />
          ) : videosList?.length === 0 &&
          (!allList.total_count|| allList.total_count === 0) &&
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
              {account_type !== ACCOUNT_TYPE?.ADMIN ? (
                <>
                  <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
                    Create your first Video
                  </h2>
                  <Button type="button" onClick={handleOpenVideoUploadModal}>
                    + Create video
                  </Button>
                </>
              ) : (
                <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
                  No Data found
                </h2>
              )}
            </div>
          ) : (
            <>
              {videosList && Array.isArray(videosList) ? (
                <div className="overflow-y-auto">
                  <DataTable
                    setVideosList={setVideosList}
                    setSearchQuery={handleSearch}
                    columns={columns}
                    data={videosList}
                    disabledRows={[null, "processing"]} //
                    getRowId={(row: any) => row.mux_status}
                    onPageChange={(num: any) => fetchVideos("", num)}
                    currentPage={page}
                    allList={allList}
                    lastVideoElementRef={lastVideoElementRef}
                  />
                  {scrollLoading && hasMore && (
                    <div className="flex justify-center py-4">
                      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                    </div>
                  )}
                </div>
              ) : (
                <div>No data available</div>
              )}
              {allList.total_count === 0 && (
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
          <SubscriberList channel={channel}/>
        </TabsContent>
        <TabsContent value="playList">
          <PlayListing channel={channel}/>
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
        <TabsContent value="reviews">
          <Reviews id={id} channel={channel}/>
        </TabsContent>
      </Tabs>
    </div>
  );
};
export default VideoList;
