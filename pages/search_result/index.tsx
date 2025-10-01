import React, { useEffect, useState } from "react";
import ChannelCard from "@/components/cards-layout/ChannelCard";
import ProfileCard from "@/components/cards-layout/ProfileCard";
import VideoCard from "@/components/cards-layout/VideoCard";
import {
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useGlobal } from "@/context/gloabl-context";
import { Select } from "@radix-ui/react-select";
import { Button } from "@/components/ui/button";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import usePopularChannels from "@/customHooks/usePopularChannels";
import useCreatorList from "@/customHooks/useCreator";
import Loader from "@/components/common/Loader";
import Image from "next/image";
import VideoCardLoader from "@/components/skelton_loader/VideoCardLoader";
import ChannelCardLoader from "@/components/skelton_loader/ChannelCardLoader";
import ProfileCardLoader from "@/components/skelton_loader/ProfileCardLoader";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { useRouter } from "next/router";
import { MembershipModal } from "@/components/channel/BuyMembership";
import { formatText, slugify } from "@/utils/text_utils";

const Index = () => {
  const { selectedCategory, setSelectedCategory } = useGlobal();
  const [selectedType, setSelectedType] = useState("All type");
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const [videoPage, setVideoPage] = useState(1);
  const [channelPage, setChannelPage] = useState(1);
  const [creatorPage, setCreatorPage] = useState(1);

  const [searchType, setSearchType] = useState<string | null>(null);
  const [querySearch, setQuerySearch] = useState<string | null>(null);

  useEffect(() => {
    const queryString = router.asPath.split("?")[1];
    if (queryString) {
      const params = new URLSearchParams(queryString);
      const type = params.get("type");
      const search = params.get("search");

      setSearchType(type);
      setQuerySearch(search);

      // If this is a category search and we don't have a selectedCategory yet,
      // try to find the category from the search parameter
      if (type === "category_list" && !selectedCategory && search) {
        const storedCategory = localStorage.getItem("selectedCategory");
        if (storedCategory) {
          const parsedCategory = JSON.parse(storedCategory);
          setSelectedCategory(parsedCategory);
        }
      }
    }
  }, [router.asPath, selectedCategory]);
  const { account_type } = useGlobal();

  const {
    videos,
    loading: videoLoading,
    error: videoError,
    refetch: videoRefetch,
    hasMore: videoHasMore,
    total: videoTotal,
    fetchMore: fetchMoreVideos,
  } = useAccessTypeVideos({
    page: videoPage,
    limit: 50,
    ...(searchType === "category_list"
      ? {
          category_id: Array.isArray(querySearch)
            ? querySearch[0]
            : querySearch,
        }
      : {
          search_key: Array.isArray(querySearch) ? querySearch[0] : querySearch,
        }),
  });

  const {
    creators,
    loading: creatorLoading,
    error: creatorError,
    page,
    total: creatorTotal,
    limit: creatorLimit,
    search,
    updateSearch,
    setLimit,
    refetch: creatorRefetch,
    hasMore: creatorHasMore,
    fetchMore: fetchMoreCreators,
  } = useCreatorList({
    initialPage: creatorPage,
    initialLimit: 50,
    ...(searchType === "category_list"
      ? {
          initialCategoryId: Array.isArray(querySearch)
            ? querySearch[0]
            : querySearch,
        }
      : {
          initialSearch: Array.isArray(querySearch)
            ? querySearch[0]
            : querySearch,
        }),
  });

  const {
    channels: popularChannels,
    loading: channelLoading,
    error: channelError,
    total: channelTotal,
    refetch: channelRefetch,
    hasMore: channelHasMore,
    fetchMore: fetchMoreChannels,
  } = usePopularChannels({
    page: channelPage,
    limit: 50,
    ...(searchType === "category_list"
      ? {
          category_id: Array.isArray(querySearch)
            ? querySearch[0]
            : querySearch,
        }
      : {
          search_key: Array.isArray(querySearch) ? querySearch[0] : querySearch,
        }),
  });

  const Types = ["All type", "Videos", "Creators", "Channels"];
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [visibleVideos, setVisibleVideos] = useState(8);
  const [visibleChannels, setVisibleChannels] = useState(8);
  const [visibleProfiles, setVisibleProfiles] = useState(8);
  const [containerHeight, setContainerHeight] = useState(720);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [channelId, setChannelId] = useState<any>(null);

  const handleSelectChange = (value: any) => {
    setSelectedType(value);
  };

  const handleViewMoreVideos = () => {
    setVisibleVideos((prev) => prev + 20);
    setContainerHeight(850);
    if (visibleVideos >= videos.length && videoHasMore) {
      setVideoPage((prevPage) => prevPage + 1);
    }
  };

  const handleViewMoreChannels = () => {
    setVisibleChannels((prev) => prev + 20);
    setContainerHeight(800);
    if (visibleChannels >= popularChannels.length && channelHasMore) {
      setChannelPage((prevPage) => prevPage + 1);
    }
  };

  const handleViewMoreProfiles = () => {
    setVisibleProfiles((prev) => prev + 20);
    setContainerHeight(800);
    if (visibleProfiles >= creators.length && creatorHasMore) {
      setCreatorPage((prevPage) => prevPage + 1);
    }
  };

  useEffect(() => {
    if (videoPage > 1 && videoHasMore) {
      fetchMoreVideos();
    } else if (channelPage > 1 && channelHasMore) {
      fetchMoreChannels();
    } else if (creatorPage > 1 && creatorHasMore) {
      fetchMoreCreators();
    }
  }, [videoPage, channelPage, creatorPage]);

  useEffect(() => {
    videoRefetch();
    creatorRefetch();
    channelRefetch();
  }, [selectedCategory, router.query]);

  useEffect(() => {
    // Only load from localStorage if selectedCategory is not already set
    if (!selectedCategory) {
      const storedCategory = localStorage.getItem("selectedCategory");
      if (storedCategory) {
        try {
          const parsedCategory = JSON.parse(storedCategory);
          setSelectedCategory(parsedCategory);
        } catch (error) {
          console.error("Error parsing selectedCategory from localStorage:", error);
        }
      }
    }
  }, [selectedCategory]);

  useEffect(() => {
    setTimeout(() => {
      setIsLoading(false);
    }, 1000);
  }, []);

  const isDataAvailable =
    videos.length > 0 || popularChannels.length > 0 || creators.length > 0;

  const rowVideoClick = (video: any) => {
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };

    router.push(
      {
        pathname: `/video/${slugify(video.title, video.id)}`,
        query: queryParams,
      },
      `/video/${slugify(video.title, video.id)}`,
      { shallow: true }
    );
  };

  const rowChannelClick = (video: any) => {
    if (video?.privacy_type !== "public" && account_type === "") {
      setShowAuthModal(true);
    } else {
      router.push(
        {
          pathname: `/channel/${slugify(video.channel_name, video.channel_id)}`,
          query: {
            channel_id: video.channel_id,
            channel_name: video.channel_name,
          },
        },
        `/channel/${slugify(video.channel_name, video.channel_id)}`,
        { shallow: true }
      );
    }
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
    } else if (account_type !== "" && !video?.is_Channel_purchased) {
      setIsDialogOpenMembership(!isDialogOpenMembership);
    } else {
      router.push(
        {
          pathname: `/video/${slugify(video.title, video.id)}`,
          query: queryParams,
        },
        `/video/${slugify(video.title, video.id)}`,
        { shallow: true }
      );
    }
  };

  const rowCreatorClick = (e: React.MouseEvent, video: any) => {
    e.stopPropagation();
    router.push(
      {
        pathname: `/creator/${slugify(
          video.creator_name,
          video.video_creator_id
        )}`,
        query: {
          creator_id: video.video_creator_id,
          creator_name: video.creator_name,
        },
      },
      `/creator/${slugify(video.creator_name, video.video_creator_id)}`,
      { shallow: true }
    );
  };

  const onConfirm = async () => {
    await router.push(
      {
        pathname: `/channel/${slugify(
          channelId.channel_name,
          channelId.channel_id
        )}`,
        query: {
          channel_id: channelId.channel_id,
          channel_name: channelId.channel_name,
        },
      },
      `/channel/${slugify(channelId.channel_name, channelId.channel_id)}`,
      { shallow: true }
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };

  return (
    <div className="flex justify-center bg-transparent h-full mt-2">
      <div className="h-full w-full">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-2xl font-bold text-white">
            {isLoading ? (
              <span>...</span>
            ) : searchType === "globalSearch" ? (
              `Search Results for: ${querySearch || ""}`
            ) : (
              selectedCategory?.label || (searchType === "category_list" ? "Category Results" : "Search Results")
            )}
          </h1>
          <div className="max-w-fit ">
            <Select onValueChange={handleSelectChange} value={selectedType}>
              <SelectTrigger className="mt-1 2xl:h-10 h-10 font-medium bg-white mr-2">
                <SelectValue placeholder="Select Type" />
              </SelectTrigger>
              <SelectContent className="font-medium">
                {Types.map((category, index) => (
                  <SelectItem key={index} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Search and Filter Section */}
        <div className="bg-[#F3F4F6] rounded-lg overflow-hidden w-full md:p-6 p-3 border flex flex-col  min-h-[80vh]">
          {isLoading ? (
            <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 ">
              {Array.from({ length: 12 }, (_, index) => (
                <div key={index} className="w-[350px]   mx-6 ">
                  <VideoCardLoader height="303px" width="330px" />
                </div>
              ))}
            </div>
          ) : isDataAvailable ? (
            <>
              {/* Videos Section */}
              {(selectedType === "All type" || selectedType === "Videos") && (
                <div className=" ">
                  {videoLoading ? (
                    <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                      {Array.from({ length: 12 }, (_, index) => (
                        <div key={index} className="w-[350px] mx-2">
                          <VideoCardLoader height="303px" width="330px" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    videos.length > 0 && (
                      <div className="  mb-10 ">
                        <h2 className="text-2xl font-bold  px-4">Videos</h2>
                        <div
                          className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 overflow-y-auto py-3 px-2 mb-4"
                          style={{ maxHeight: `${containerHeight}px` }}
                        >
                          {videos
                            .slice(0, visibleVideos)
                            .map((video, index) => (
                              <VideoCard
                                video={video}
                                key={index}
                                onRowVideoClick={() => rowVideoClick(video)}
                                onRowChannelClick={() => rowChannelClick(video)}
                                onRowCreatorClick={(e) =>
                                  rowCreatorClick(e, video)
                                }
                              />
                            ))}
                        </div>
                        {visibleVideos < videoTotal && (
                          <div className="w-full">
                            <div className="w-fit mx-auto mt-5">
                              <Button
                                className="text-[#374151] border-gray-300 border bg-white hover:bg-white mx-auto "
                                onClick={handleViewMoreVideos}
                              >
                                View more videos
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Channels Section */}
              {(selectedType === "All type" || selectedType === "Channels") && (
                <div>
                  {channelLoading ? (
                    <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                      {Array.from({ length: 12 }, (_, index) => (
                        <div key={index} className="w-[350px] mx-2">
                          <ChannelCardLoader height="303px" width="330px" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    popularChannels.length > 0 && (
                      <div className=" mb-10">
                        <h2 className="text-2xl font-bold mb-2 px-4">
                          Channels
                        </h2>
                        <div
                          className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 overflow-y-auto mb-4 px-3"
                          style={{ maxHeight: `${containerHeight}px` }}
                        >
                          {popularChannels
                            .slice(0, visibleChannels)
                            .map((channel, index) => (
                              <ChannelCard key={index} channel={channel} />
                            ))}
                        </div>
                        {visibleChannels < channelTotal && (
                          <div className="w-full">
                            <div className="w-fit mx-auto mt-5">
                              <Button
                                className="text-[#374151] border-gray-300 border bg-white hover:bg-white mx-auto "
                                onClick={handleViewMoreChannels}
                              >
                                View more channels
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}

              {/* Creators Section */}
              {(selectedType === "All type" || selectedType === "Creators") && (
                <div>
                  {creatorLoading ? (
                    <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4">
                      {Array.from({ length: 12 }, (_, index) => (
                        <div key={index} className="w-[350px] mx-2">
                          <ProfileCardLoader height="303px" width="330px" />
                        </div>
                      ))}
                    </div>
                  ) : (
                    creators.length > 0 && (
                      <div className="">
                        <h2 className="text-2xl font-bold mb-2 px-4">
                          Creators
                        </h2>
                        <div
                          className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 overflow-y-auto  px-3"
                          style={{ maxHeight: `${containerHeight}px` }}
                        >
                          {creators
                            .slice(0, visibleProfiles)
                            .map((profile, index) => (
                              <ProfileCard key={index} profile={profile} />
                            ))}
                        </div>
                        {visibleProfiles < creatorTotal && (
                          <div className="w-full">
                            <div className="w-fit mx-auto mt-5">
                              <Button
                                className="text-[#374151] border-gray-300 border bg-white hover:bg-white mx-auto"
                                onClick={handleViewMoreProfiles}
                              >
                                View more creators
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </>
          ) : (
            <div className="h-[80.5vh] flex items-center justify-center flex-col">
              <Image
                src="/images/empty_model.png" // Replace with your image path
                alt="No Channels"
                objectFit="none"
                width={200}
                height={200}
              />
              <h2 className="text-xl font-bold mb-4 text-slate-700 mt-5">
                No data found
              </h2>
            </div>
          )}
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

      <MembershipModal
        openBuyMembership={isDialogOpenMembership}
        onOpenChange={() => {
          setIsDialogOpenMembership(!isDialogOpenMembership);
        }}
        onConfirm={onConfirm}
      />
    </div>
  );
};

export default Index;
