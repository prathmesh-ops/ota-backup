//@ts-nocheck
import React, { useEffect, useState } from "react";
import VideoCard from "../cards-layout/VideoCard";
import { Button } from "../ui/button";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import Crown from "../../public/images/crown.svg";
import NodataImage from "../common/NodataImage";
import { useGlobal } from "@/context/gloabl-context";
import ChannelInsideDetialsLoader from "../skelton_loader/ChannelInsideDetialsLoader";
import { formatText, slugify } from "@/utils/text_utils";

const Exclusive = ({
  searchQuery,
  channelId,
  statusSelected,
  isFromCreator = false,
  AsID,
  onOpenModal,
  channel,
  setCallbackUrl,
}: any) => {
  const [featuredData, setFeaturedData] = useState([]);
  const [allData, setAllData] = useState({});
  const router = useRouter();
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const { account_type } = useGlobal();
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [featuredCounts, setFeaturedCounts] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const rowVideoClick = (video) => {
    if (
      (channel?.privacy_type === "private" ||
        channel?.privacy_type === "public") &&
      userData.id !== video.video_creator_id &&
      !account_type
    ) {
      onOpenModal();
      setCallbackUrl(
        isFromCreator
          ? `/creator/${slugify(
              AsID,
              video.video_creator_id
            )}/channel/${slugify(video.channel_name,video?.channel_id)}/video/${slugify(
              video.title,
              video.id
            )}`
          : `/channel/${slugify(
              video.channel_name,
              video.channel_id
            )}/video/${slugify(video.title,video.id)}`
      );
    } else {
      if (isFromCreator) {
        router.push(
          {
            pathname: `/creator/${slugify(
              AsID,
              video.video_creator_id
            )}/channel/${slugify(video.channel_name)}/video/${slugify(
              video.title,
              video.id
            )}`,
            query: {
              // creator_id:AsID,
              // channel_id:channelId,

              video_id: video.id,
              video_name: video.title,

              // Add other relevant details as needed
            },
          },
          `/creator/${slugify(
            AsID,
            video.video_creator_id
          )}/channel/${slugify(video.channel_name,channel?.channel_id)}/video/${slugify(
            video.title,
            video.id
          )}`, // This is the URL that will be shown in the browser
          { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      } else {
        router.push(
          {
            pathname: `/channel/${slugify(
              video.channel_name,video.channel_id
            )}/video/${slugify(video.title, video.id)}`,
            query: {
              video_id: video.id,
              video_name: video.title,

              // Add other relevant details as needed
            },
          },
          `/channel/${slugify(
            video.channel_name,
            video.channel_id
          )}/video/${slugify(video.title,video.id)}`, // This is the URL that will be shown in the browser
          { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      }
    }
  };

  const rowChannelClick = (video) => {
    if (video?.privacy_type !== "public" && account_type === "") {
      onOpenModal();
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

  const rowCreatorClick = (e, video) => {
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

  const fetchVideoList = async (searchQuery, statusSelected, page = 1, append = false) => {
    if (!append) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    const data = {
      page: page,
      limit: itemsPerPage,
      search_key: searchQuery ? searchQuery : "",
      channel_id: channel.id,
      is_featured: false,
      access_type: "exclusive",
    };

    try {
      const featured = await Api.getPublicVideos(data);
      const excludedFeatured = featured.data.videos?.filter(
        (item) => item.is_featured === false
      );

      if (featured?.status) {
        if (append) {
          setFeaturedData(prev => [...prev, ...excludedFeatured]);
        } else {
          setFeaturedData(excludedFeatured);
          setCurrentPage(1);
          // Reset featured count on new search/initial load
          setFeaturedCounts(0);
        }
        setAllData(featured.data);
        setTotalCount(featured.data.filter_count);

        // Only add to featured count if we're appending (pagination)
        if (append) {
          const featuredVideosCount = featured.data.videos?.filter(
            (item) => item.is_featured === true
          ).length || 0;
          setFeaturedCounts(prev => prev + featuredVideosCount);
        }
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchVideoList();
  }, []);
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchQuery) {
      const timeout = setTimeout(() => {
        setCurrentPage(1);
        fetchVideoList(searchQuery, statusSelected, 1, false);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      setCurrentPage(1);
      fetchVideoList("", statusSelected, 1, false);
    }
  }, [searchQuery]);

  // Function to handle "View More"
  const handleViewMore = async () => {
    const nextPage = currentPage + 1;
    setCurrentPage(nextPage);
    await fetchVideoList(searchQuery, statusSelected, nextPage, true);
  };

  return loading ? (
    <ChannelInsideDetialsLoader />
  ) : featuredData?.length > 0 ? (
    <div className="sm:px-8 px-3 py-3">
      <div className="text-black font-bold text-[20px] flex flex-row gap-2 items-center">
        <div> Exclusive Videos </div>
        <div>
          <Crown className="w-[30px] h-[23px] mb-1.5" alt="crown" />
        </div>
      </div>
      <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 max-h-[1048px] overflow-y-auto no-scrollbar mb-[40px] pb-2">
        {featuredData?.map((video: any, index: any) => (
          //@ts-ignore
          <div key={index} className=" cursor-pointer">
            <VideoCard
              video={video}
              isPrice={true}
              onRowVideoClick={() => rowVideoClick(video)}
              onRowChannelClick={() => rowChannelClick(video)}
              onRowCreatorClick={(e) => rowCreatorClick(e, video)}
            />
          </div>
        ))}
      </div>
      {featuredData.length < (totalCount - featuredCounts) && (
        <div className="flex flex-row justify-center items-center mt-6 pb-4">
          <Button
            variant="outline"
            className="text-[#374151] text-[14px] font-medium"
            onClick={handleViewMore}
            disabled={loadingMore}
          >
            {loadingMore ? "Loading..." : "View more videos"}
          </Button>
        </div>
      )}
    </div>
  ) : (searchQuery || statusSelected) && featuredData?.length === 0 ? (
    <div className="w-full px-8">
      <div className="text-black font-semibold text-[20px]">
        Exclusive Videos
      </div>
      <div className="mt-4 mb-6">
        <NodataImage message="No videos found." />
      </div>
    </div>
  ) : (
    <></>
  );
};

export default Exclusive;
