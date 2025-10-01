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
import Reviews from "@/pages/help-desk/list/reviews";
import Featured from "./featuredVideo";
import FreeVideos from "./freeVideos";
import Membership from "./membership";
import Exclusive from "./exclusive";
import MarketPlace from "@/pages/creator/[id]/marketPlace";
import ChannelInsideDetialsLoader from "../skelton_loader/ChannelInsideDetialsLoader";
import CreatorInfo from "../creator/CreatoInfo";
import PlayListing from "../playlist/playListing";
import DynamicHTML from "../channel/dynamicHtml";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";

const WatcherVideoList = ({
  channel,
  account_type,
  isFromCreator = false,
  onOpenModal,
  setCallbackUrl
}: any) => {
  const router = useRouter();
  const { id: AsID, channelId } = router.query;
  let id = channelId ? channelId : AsID;
  const [page, setPage] = useState(1);
  const { setRefreshChannel, refreshChannel } = useGlobal();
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
      const response = await Api.getPublicVideos({
        page: pageNum,
        limit: limit,
        search_key: search_key || "",
        channel_id: `${channel.id}`,
      });

      if (response.status) {

        const data = response?.data?.data?.videos;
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
  }, [refreshChannel]);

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
            <TabsTrigger value="account" className="text-sm font-medium pb-2 w-fit mx-auto">
              Videos
            </TabsTrigger>
         {getAccountType()!==ACCOUNT_TYPE.CREATOR &&   <TabsTrigger value="playList" className="text-sm font-medium pb-2 w-fit mx-auto">
              Playlists
            </TabsTrigger>}
           {getAccountType()!==ACCOUNT_TYPE.CREATOR &&  <TabsTrigger value="about" className="text-sm font-medium pb-2 w-fit mx-auto">
              About
            </TabsTrigger>}
          {getAccountType()!==ACCOUNT_TYPE.CREATOR &&   <TabsTrigger
              value="reviews"
              className="text-sm font-medium pb-2 w-fit mx-auto"
            // disabled={account_type===ACCOUNT_TYPE?.CREATOR ? false : !channel?.allow_reviews}
            >
              Reviews
            </TabsTrigger>}
          </TabsList>
        </div>
        <TabsContent value="playList">
          <PlayListing channel={channel}/>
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
            <>
              {(typeSelected === "free" || typeSelected === null) && (
                <Featured
                  onOpenModal={onOpenModal}
                  channel={channel}
                  channelId={id}
                  searchQuery={searchQuery}
                />
              )}
              {(typeSelected === "free" || typeSelected === null) && (
                <FreeVideos
                  onOpenModal={onOpenModal}
                  channel={channel}
                  AsID={AsID}
                  isFromCreator={isFromCreator}
                  searchQuery={searchQuery}
                  channelId={id}
                  statusSelected={typeSelected}
                  setCallbackUrl={setCallbackUrl}
                />
              )}
              {(typeSelected === "membership" || typeSelected === null) && (
                <Membership
                  onOpenModal={onOpenModal}
                  channel={channel}
                  AsID={AsID}
                  isFromCreator={isFromCreator}
                  searchQuery={searchQuery}
                  channelId={id}
                  statusSelected={typeSelected}
                  setCallbackUrl={setCallbackUrl}
                />
              )}
              {(typeSelected === "exclusive" || typeSelected === null) && (
                <Exclusive
                  onOpenModal={onOpenModal}
                  channel={channel}
                  AsID={AsID}
                  isFromCreator={isFromCreator}
                  searchQuery={searchQuery}
                  channelId={id}
                  statusSelected={typeSelected}
                  setCallbackUrl={setCallbackUrl}
                />
              )}
              {allList.filter_count === 0 && typeSelected === null && (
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
              <MarketPlace />
            </>
          )}
        </TabsContent>
        <TabsContent value="about">
          {channel?.description?.length > 0 ? (
            <div className="text-black py-4 px-6 text-sm">
              <h2 className="text-[18px] font-bold text-black bg-white mb-4">Channel Description</h2>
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
