import React, { useEffect, useState, useRef, useCallback } from "react";
import { useGlobal } from "@/context/gloabl-context";
import VideoCard from "@/components/cards-layout/VideoCard";
import ChannelCard from "@/components/cards-layout/ChannelCard";
import ProfileCard from "@/components/cards-layout/ProfileCard";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import usePopularChannels from "@/customHooks/usePopularChannels";
import useCreatorList from "@/customHooks/useCreator";
import Loader from "@/components/common/Loader";
import VideoCardLoader from "@/components/skelton_loader/VideoCardLoader";
import ChannelCardLoader from "@/components/skelton_loader/ChannelCardLoader";
import ProfileCardLoader from "@/components/skelton_loader/ProfileCardLoader";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { useRouter } from "next/router";
import { ChannelSubScription } from "@/components/channel/ChannelSubscription";
import usePromotedVideos from "@/customHooks/usePromotedVideos";
import { formatText, slugify } from "@/utils/text_utils";

const ViewMore = () => {
  const { searchTitle, categories, setSearchTitle } = useGlobal();
  const [data, setData] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const loaderRef = useRef(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState<any>(null);
  const router = useRouter();
  const { account_type } = useGlobal();
  const [channelId, setChannelId] = useState<any>(null);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const {
    videos,
    loading: videoLoading,
    total: videoTotal,
    fetchMore: fetchMoreVideos,
    hasMore: videoHasMore,
  } = useAccessTypeVideos({
    access_type: searchTitle ? searchTitle.accessType : "",
    page,
  });
  const {
    promotedVideos,
    prmotedLoading,
    prmotedError,
    totalPromoted,
    hasMorePromoted,
    fetchMorePromoted,
    refetchPromoted,
  } = usePromotedVideos({ page });
  const {
    channels,
    loading: channelLoading,
    total: channelTotal,
    fetchMore: fetchMoreChannels,
    hasMore: channelHasMore,
  } = usePopularChannels({
    page,
  });

  const {
    creators,
    loading: profileLoading,
    total: profileTotal,
    fetchMore: fetchMoreCreators,
    hasMore: profileHasMore,
  } = useCreatorList({
    initialPage: page,
  });
  // Load searchTitle from localStorage only once on component mount
  useEffect(() => {
    const storedSearchTitle = localStorage.getItem("searchTitle");
    if (storedSearchTitle && (!searchTitle.category || !searchTitle.heading)) {
      setSearchTitle(JSON.parse(storedSearchTitle));
    }
  }, [ searchTitle]);
  // Update data when searchTitle or related data changes
  useEffect(() => {
    if (searchTitle && searchTitle.category) {
      if (searchTitle.category === "videos" && videos.length > 0) {
        setData(videos);
        setHasMore(videoHasMore);
      } else if (searchTitle.category === "promoted-videos" && promotedVideos?.length > 0) {
        setData(promotedVideos);
        setHasMore(hasMorePromoted);
      } else if (searchTitle.category === "channels" && channels.length > 0) {
        setData(channels);
        setHasMore(channelHasMore);
      } else if (searchTitle.category === "profiles" && creators.length > 0) {
        setData(creators);
        setHasMore(profileHasMore);
      }
    }
  }, [searchTitle, videos, promotedVideos, channels, creators, videoHasMore, hasMorePromoted, channelHasMore, profileHasMore]);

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
  


  useEffect(() => {
    if (page > 1) {
      setLoadingMore(true);
      if (searchTitle.category === "videos") {
        fetchMoreVideos();
      } else if (searchTitle.category === "promoted-videos") {
        fetchMorePromoted();
      } else if (searchTitle.category === "channels") {
        fetchMoreChannels();
      } else if (searchTitle.category === "profiles") {
        fetchMoreCreators();
      }
      setLoadingMore(false);
    }
  }, [page]);

  useEffect(() => {
    if (searchTitle) {
      if (searchTitle.category === "videos" && videos.length > 0) {
        setData((prevData) => {
          const uniqueVideos: any = new Set(
            [...prevData, ...videos].map((video) => video.id)
          );
          return [...uniqueVideos].map(
            (id) =>
              prevData.find((video) => video.id === id) ||
              videos.find((video) => video.id === id)
          );
        });
      } else if (
        searchTitle.category === "promoted-videos" &&
        promotedVideos?.length > 0
      ) {
        setData((prevData) => {
          const uniqueChannels: any = new Set(
            [...prevData, ...promotedVideos].map((channel) => channel.id)
          );
          return [...uniqueChannels].map(
            (id) =>
              prevData.find((channel) => channel.id === id) ||
              promotedVideos.find((channel) => channel.id === id)
          );
        });
      } else if (searchTitle.category === "channels" && channels.length > 0) {
        setData((prevData) => {
          const uniqueChannels: any = new Set(
            [...prevData, ...channels].map((channel) => channel.id)
          );
          return [...uniqueChannels].map(
            (id) =>
              prevData.find((channel) => channel.id === id) ||
              channels.find((channel) => channel.id === id)
          );
        });
      } else if (searchTitle.category === "profiles" && creators.length > 0) {
        setData((prevData) => {
          const uniqueProfiles: any = new Set(
            [...prevData, ...creators].map((profile) => profile.id)
          );
          return [...uniqueProfiles].map(
            (id) =>
              prevData.find((profile) => profile.id === id) ||
              creators.find((profile) => profile.id === id)
          );
        });
      }
    }
  }, [videos, channels, creators, searchTitle, promotedVideos]);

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
  const rowVideoClickMembership = (video: any) => {
    setChannelId(video);
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };

    if (
      account_type === "" ||
      (video?.privacy_type !== "public" && account_type === "")
    ) {
      setShowAuthModal(true);
      setCallbackUrl(`/video/${slugify(video.title,video.id)}`);
    } else if (account_type !== "" && !video?.is_Channel_purchased) {
      setIsDialogOpenMembership(!isDialogOpenMembership);
    } else {
      router.push(
        {
          pathname: `/video/${slugify(video.title,video.id)}`,
          query: queryParams,
        },
        `/video/${slugify(video.title,video.id)}`,
        { shallow: true }
      );
    }
  };
  const rowChannelClick = (video: any) => {
    if (video?.privacy_type !== "public" && account_type === "") {
      setShowAuthModal(true);
      setCallbackUrl(`/channel/${slugify(video.channel_name,video.channel_id)}`);
    } else {
      router.push(
        {
          pathname: `/channel/${slugify(video.channel_name,video.channel_id)}`,
          query: {
            channel_id: video.channel_id,
            channel_name: video.channel_name,
          },
        },
        `/channel/${slugify(video.channel_name,video.channel_id)}`,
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
  const onConfirm = async () => {
    await router.push(
      {
        pathname: `/channel/${slugify(channelId.channel_name,channelId.channel_id)}`,
        query: {
          channel_id: channelId.channel_id,
          channel_name: channelId.channel_name,
        },
      },
      `/channel/${slugify(channelId.channel_name,channelId.channel_id)}`,
      { shallow: true }
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  return (
    <div className="flex justify-center bg-transparent h-full mt-2 ">
      <div className="h-full w-full">
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-2xl font-bold text-white">
            {searchTitle.heading}
          </h1>
        </div>

        <div className="bg-[#F3F4F6] rounded-lg overflow-hidden w-full p-6 border flex flex-col gap-y-5">
          {searchTitle.category === "videos" && (
            <div className="mb-4">
              {videoLoading ? (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {Array.from({ length: 12 }, (_, index) => (
                    <div key={index} className="w-[350px] mx-2">
                      <VideoCardLoader height="303px" width="350px" />
                    </div>
                  ))}
                </div>
              ) : data.length === 0 ? (
                <p className="text-center text-gray-600">
                  No videos available at the moment.
                </p>
              ) : (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {data.map((video, index) => {
                    if (data.length === index + 1) {
                      return (
                        <div ref={lastElementRef} key={video.id}>
                          <VideoCard
                            video={video}
                            key={index}
                            onRowVideoClick={() =>
                              video.access_type === "membership"
                                ? rowVideoClickMembership(video)
                                : rowVideoClick(video)
                            }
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
                        onRowVideoClick={() =>
                          video.access_type === "membership"
                            ? rowVideoClickMembership(video)
                            : rowVideoClick(video)
                        }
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
          )}
          {searchTitle.category === "promoted-videos" && (
            <div className="mb-4">
              {prmotedLoading ? (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {Array.from({ length: 12 }, (_, index) => (
                    <div key={index} className="w-[350px] mx-2">
                      <VideoCardLoader height="303px" width="350px" />
                    </div>
                  ))}
                </div>
              ) : data.length === 0 ? (
                <p className="text-center text-gray-600">
                  No videos available at the moment.
                </p>
              ) : (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {data.map((video, index) => {
                    if (data.length === index + 1) {
                      return (
                        <div ref={lastElementRef} key={video.id}>
                          <VideoCard
                            video={video}
                            key={index}
                            onRowVideoClick={() =>
                              video.access_type === "membership"
                                ? rowVideoClickMembership(video)
                                : rowVideoClick(video)
                            }
                            onRowChannelClick={() => rowChannelClick(video)}
                            onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                            isPrice={true}
                          />
                        </div>
                      );
                    }
                    return (
                      <VideoCard
                        key={index}
                        video={video}
                        onRowVideoClick={() =>
                          video.access_type === "membership"
                            ? rowVideoClickMembership(video)
                            : rowVideoClick(video)
                        }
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
          )}
          {searchTitle.category === "channels" && (
            <div className="mb-4">
              {channelLoading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-5">
                  {Array.from({ length: 12 }, (_, index) => (
                    <div key={index} className="w-[350px] mx-2">
                      <ChannelCardLoader height="303px" width="350px" />
                    </div>
                  ))}
                </div>
              ) : data.length === 0 ? (
                <p className="text-center text-gray-600">
                  No channels available at the moment.
                </p>
              ) : (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {data.map((channel, index) => {
                    if (data.length === index + 1) {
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

          {searchTitle.category === "profiles" && (
            <div>
              {profileLoading ? (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {Array.from({ length: 12 }, (_, index) => (
                    <div key={index} className="w-[350px] mx-2">
                      <ProfileCardLoader height="303px" width="279px" />
                    </div>
                  ))}
                </div>
              ) : data.length === 0 ? (
                <p className="text-center text-gray-600">
                  No profiles found at the moment.
                </p>
              ) : (
                <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                  {data.map((profile, index) => {
                    if (data.length === index + 1) {
                      return (
                        <div ref={lastElementRef} key={index}>
                          <ProfileCard profile={profile} />
                        </div>
                      );
                    }
                    return <ProfileCard key={index} profile={profile} />;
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
        </div>
      </div>
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setShowModal={setShowModal}
        setType={setType}
        callbackUrl={callbackUrl}
      />
      <ChannelSubScription
        openBuyMembership={isDialogOpenMembership}
        onOpenChange={() => {
          setIsDialogOpenMembership(!isDialogOpenMembership);
        }}
        onConfirm={onConfirm}
      />

      <LoginAsPopup
        open={showModal}
        closeIcon={() => setShowModal(false)}
        method={type}
        callbackUrl={callbackUrl}
      />
    </div>
  );
};

export default ViewMore;
