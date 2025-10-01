// @ts-nocheck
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
import Reviews from "@/pages/help-desk/list/reviews";
import MarketPlace from "@/pages/creator/[id]/marketPlace";
import ChannelInsideDetialsLoader from "@/components/skelton_loader/ChannelInsideDetialsLoader";
import CreatorInfo from "@/components/creator/CreatoInfo";
import DataTable from "../../../../../../../components/videotable/dataTableAdmin";
import { Columns } from "../../../../../../../components/videotable/columnsAdmin";
import PlayListing from "@/components/adminPlaylist/playListing";
import DynamicHTML from "@/components/channel/dynamicHtml";
import CreatorDetailsPlayList from "@/components/adminPlaylist/creatorPlayList";

const WatcherVideoList = ({
  channel,
  account_type,
  isFromCreator = false,
  onOpenModal,
}: any) => {
  const router = useRouter();
  const { id: AsID, channelId } = router.query;
  let id = channelId ? channelId : AsID;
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
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef(null);
  const [scrollLoading, setScrollLoading] = useState(false);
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
      const response = await Api.getAdminVideos({
        page: pageNum,
        limit: limit,
        access_type: typeKey || "",
        search_key: search_key || "",
        channel_id: `${id}`,
        creator_id: AsID,
      });

      if (response.status) {
        const data = response?.data?.videos;
        setAllList(response.data);

        if (append) {
          setVideosList((prev) => [...prev, ...data]);
          setRefreshChannel(true);
        } else {
          setVideosList(data);
        }

        setHasMore(data?.length >= limit);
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
  }, [refreshChannel,channelRefreshOnNotification]);
  // useEffect(() => {
  //   if (debounceTimeout) {
  //     clearTimeout(debounceTimeout);
  //   }
  //   if (searchQuery) {
  //     const timeout = setTimeout(() => {
  //       fetchVideos(searchQuery);
  //     }, 500); // Debounce delay of 500ms
  //     setDebounceTimeout(timeout);
  //   } else {
  //     fetchVideos();
  //   }
  // }, [searchQuery]); // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearch = (value: any) => {
    setPage(1);

    setSearchQuery(value || null);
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
  useEffect(() => {
    if (page > 1) {
      fetchVideos(searchQuery, page, statusSelected, typeSelected, true);
    }
  }, [page]);
  
  return (
    <div className="mx-auto relative bg-white  pt-2 rounded-lg min-h-72">
      <Tabs defaultValue="account" className="relative">
        <div className="w-full px-4 border-b border-[#E5E7EB]">
          <TabsList className="grid grid-cols-4 w-fit h-fit gap-3 pb-0">
            <TabsTrigger value="account" className="text-sm font-medium pb-2">
              <div>Videos</div>
            </TabsTrigger>
            <TabsTrigger value="playList" className="text-sm font-medium pb-2">
              Playlists
            </TabsTrigger>
            <TabsTrigger value="about" className="text-sm font-medium pb-2">
              About
            </TabsTrigger>
            <TabsTrigger
              value="reviews"
              className="text-sm font-medium pb-2"
              // disabled={account_type===ACCOUNT_TYPE?.CREATOR ? false : !channel?.allow_reviews}
            >
              Reviews
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="playList">
          <CreatorDetailsPlayList />
        </TabsContent>
        <TabsContent value="account">
          <div className="flex items-center justify-between w-full py-4 gap-2 sm:px-6 px-3">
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
              <SelectTrigger className="w-[180px] bg-white !text-[#303030] !h-[32px]">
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
          </div>
          {/* <div className="absolute border-2 top-[25px]"></div> */}
          {loading ? (
            <ChannelInsideDetialsLoader />
          ) : (
            <div>
              {videosList && Array.isArray(videosList) ? (
                <div className="overflow-y-auto">
                  <DataTable
                    setVideosList={setVideosList}
                    setSearchQuery={handleSearch}
                    columns={Columns}
                    data={videosList}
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
              {allList &&allList.total === 0&&videosList?.length===0 && (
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
            </div>
          )}
        </TabsContent>

        <TabsContent value="about">
          {channel?.description?.length > 0 ? (
            <div className="text-black py-4 px-6 text-sm">
              <h2 className="text-[18px] font-bold text-black bg-white mb-4">
                Channel Description
              </h2>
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
          <CreatorInfo channel={channel} />
        </TabsContent>
        <TabsContent value="reviews">
          <Reviews channel={channel} id={id} />
        </TabsContent>
      </Tabs>
    </div>
  );
};
export default WatcherVideoList;
