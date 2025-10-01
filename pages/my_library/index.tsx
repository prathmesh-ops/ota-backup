import React, { useEffect, useState, useRef, useCallback } from "react";
import { useGlobal } from "@/context/gloabl-context";
import VideoCard from "@/components/cards-layout/VideoCard";
import ChannelCard from "@/components/cards-layout/ChannelCard";
import Loader from "@/components/common/Loader";
import VideoCardLoader from "@/components/skelton_loader/VideoCardLoader";
import ChannelCardLoader from "@/components/skelton_loader/ChannelCardLoader";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { useRouter } from "next/router";
import NodataImage from "@/components/common/NodataImage";
import Api from "@/services/ApiServices";
import { formatText, slugify } from "@/utils/text_utils";

const Index = () => {
  const { searchTitle, setSearchTitle, account_type } = useGlobal();
  const [purchasedChannels, setPurchasedChannels] = useState<any[]>([]);
  const [exclusiveVideos, setExclusiveVideos] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadingChannels, setLoadingChannels] = useState(true);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [errorChannels, setErrorChannels] = useState(false);
  const [errorVideos, setErrorVideos] = useState(false);
  const loaderRef = useRef(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();
  const [loading, setLoading] = useState<boolean>(true);
  const [channels, setChannels] = useState<any[]>([]);

  const fetchChannels = async (search = false, append = false) => {
    setLoading(true);

    try {
      const response = await Api.getChannelList(page, 10);
      if (response.status) {
        const data = response?.data?.channels;
        if (data.length > 0) {
          setChannels(data); // Set fetched data
        } else {
          setHasMore(false); // No more data to fetch
        }
      } else {
        console.error(
          "Error fetching channels:response.data.message",
          response.data
        );

        setHasMore(false); // Stop fetching more data on error
      }
    } catch (error) {

      setHasMore(false); // Stop fetching more data on error
    } finally {
      setLoading(false); // Turn off loading
    }
  };
  useEffect(() => {
    const fetchPurchasedChannels = async () => {
      try {
        const response = await Api.getPurchasedChannels({ page: 1, limit: 20 });
        const data = response.data?.channels;
        // setPurchasedChannels((prevChannels) => [...prevChannels, ...data.channels]);
        setPurchasedChannels(data);

        setHasMore(data.hasMore);
        setLoadingChannels(false);
      } catch (error) {
        setErrorChannels(true);
        setLoadingChannels(false);
      }
    };

    const fetchExclusiveVideos = async () => {
      try {
        const response = await Api.getPurchasedExclusiveVideos({
          page: 1,
          limit: 20,
        });
        const data = response?.data;
        setExclusiveVideos(data?.videos);

        setHasMore(data.hasMore);
        setLoadingVideos(false);
      } catch (error) {
        setErrorVideos(true);
        setLoadingVideos(false);
      }
    };

    fetchPurchasedChannels();
    fetchExclusiveVideos();
    fetchChannels();
  }, [page]);

  useEffect(() => {
    const storedSearchTitle = localStorage.getItem("searchTitle");
    if (storedSearchTitle) {
      setSearchTitle(JSON.parse(storedSearchTitle));
    }
  }, [setSearchTitle]);

  const lastElementRef = useCallback(
    (node: any) => {
      if (loadingMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer.current.observe(node);
    },
    [loadingMore, hasMore]
  );

  const rowVideoClick = (video: any) => {
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };

    router.push(
      {
        pathname: `/video/${slugify(video.title,video.id)}`,
        query: queryParams,
      },
      `/video/${slugify(video.title,video.id)}`,
      { shallow: true }
    );
  };

  const rowChannelClick = (channel: any) => {
    if (channel?.privacy_type !== "public" && account_type === "") {
      setShowAuthModal(true);
    } else {
      router.push(
        {
          pathname: `/channel/${slugify(channel.channel_name,channel?.channel_id)}`,
          query: {
            channel_id: channel.channel_id,
            channel_name: channel.channel_name,
          },
        },
        `/channel/${slugify(channel.channel_name,channel?.channel_id)}`,
        { shallow: true }
      );
    }
  };

  const rowCreatorClick = (e: React.MouseEvent, video: any) => {
    e.stopPropagation();
    router.push(
      {
        pathname: `/creator/${slugify(video.creator_name,video.video_creator_id)}`,
        query: {
          creator_id: video.video_creator_id,
          creator_name: video.creator_name,
        },
      },
      `/creator/${slugify(video.creator_name,video.video_creator_id)}`,
      { shallow: true }
    );
  };

  return (
    <div className="flex justify-center bg-transparent h-full mt-2 ">
      <div className="h-full w-full">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-2xl font-bold text-white">My Library</h1>
        </div>

        <div className="bg-[#F3F4F6] rounded-lg overflow-hidden w-full p-6 border flex flex-col gap-y-5">
          {channels.length > 0 && (
            <div className="mb-4">
              <h2 className="text-2xl font-semibold text-gray-800 mb-2">
                My Channels
              </h2>
              {loading ? (
                <div className="flex gap-x-2">
                  {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="w-[350px]">
                      <ChannelCardLoader height="303px" width="340px" />
                    </div>
                  ))}
                </div>
              ) : errorChannels ? (
                <p className="text-center text-red-500">
                  Error loading channels
                </p>
              ) : channels.length === 0 ? (
                <NodataImage message="No channels found" />
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {channels.map((channel, index) => {
                    if (channels.length === index + 1) {
                      return (
                        <div ref={lastElementRef} key={index}>
                          <ChannelCard channel={channel} />
                        </div>
                      );
                    }
                    return <ChannelCard key={index} channel={channel} />;
                  })}
                </div>
              )}
              {loadingMore && (
                <div className="flex justify-center ">
                  <div className="w-12 h-12 border-4 border-red-500 border-solid border-t-transparent rounded-full animate-spin "></div>
                </div>
              )}
            </div>
          )}
          <div className="mb-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Subscribed Channels
            </h2>
            {loadingChannels ? (
              <div className="flex gap-x-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="w-[350px]">
                    <ChannelCardLoader height="303px" width="340px" />
                  </div>
                ))}
              </div>
            ) : errorChannels ? (
              <p className="text-center text-red-500">Error loading channels</p>
            ) : purchasedChannels.length === 0 ? (
              <NodataImage message="No purchased channels found" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                {purchasedChannels.map((channel, index) => {
                  if (purchasedChannels.length === index + 1) {
                    return (
                      <div ref={lastElementRef} key={index}>
                        <ChannelCard channel={channel} />
                      </div>
                    );
                  }
                  return <ChannelCard key={index} channel={channel} />;
                })}
              </div>
            )}
            {loadingMore && (
              <div className="flex justify-center ">
                <div className="w-12 h-12 border-4 border-red-500 border-solid border-t-transparent rounded-full animate-spin "></div>
              </div>
            )}
          </div>

          <div className="mb-4">
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">
              Exclusive Videos
            </h2>
            {loadingVideos ? (
              <div className="flex gap-x-2">
                {Array.from({ length: 4 }, (_, index) => (
                  <div key={index} className="w-[350px]">
                    <VideoCardLoader height="303px" width="340px" />
                  </div>
                ))}
              </div>
            ) : errorVideos ? (
              <p className="text-center text-red-500">Error loading videos</p>
            ) : exclusiveVideos?.length === 0 ? (
              <NodataImage message="No exclusive videos found" />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {exclusiveVideos?.map((video, index) => {
                  if (exclusiveVideos?.length === index + 1) {
                    return (
                      <div ref={lastElementRef} key={index}>
                        <VideoCard
                          video={video}
                          onRowVideoClick={() => rowVideoClick(video)}
                          onRowChannelClick={() => rowChannelClick(video)}
                          onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                          isPrice={video?.access_type === "exclusive"}
                        />
                      </div>
                    );
                  }
                  return (
                    <VideoCard
                      key={index}
                      video={video}
                      onRowVideoClick={() => rowVideoClick(video)}
                      onRowChannelClick={() => rowChannelClick(video)}
                      onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                      isPrice={video?.access_type === "exclusive"}
                    />
                  );
                })}
              </div>
            )}
            {loadingMore && (
              <div className="flex justify-center ">
                <div className="w-12 h-12 border-4 border-red-500 border-solid border-t-transparent rounded-full animate-spin "></div>
              </div>
            )}
          </div>
        </div>
      </div>
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setShowModal={setShowModal}
        setType={setType}
      />

      <LoginAsPopup
        open={showModal}
        closeIcon={() => setShowModal(false)}
        method={type}
      />
    </div>
  );
};

export default Index;
