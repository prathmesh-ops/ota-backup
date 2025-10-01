//@ts-nocheck
import React, { useEffect, useState } from "react";
import VideoCard from "../cards-layout/VideoCard";
import { Button } from "../ui/button";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import NodataImage from "../common/NodataImage";
import Loader from "../common/Loader";
import ChannelInsideDetialsLoader from "../skelton_loader/ChannelInsideDetialsLoader";
import { formatText, slugify } from "@/utils/text_utils";

const Membership = ({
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
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const [featuredCounts, setFeaturedCounts] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const itemsPerPage = 10;
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const router = useRouter();
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const account_type =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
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
      access_type: "membership",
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

  const rowVideoClick = (video) => {
    if (
      video?.is_Channel_purchased === false &&
      userData.id !== video.video_creator_id && channel?.creator_id !== userData.id
    ) {
      onOpenModal();
      setCallbackUrl(
        isFromCreator
          ? `/creator/${slugify(AsID,video.video_creator_id)}/channel/${slugify(channel.name,channel.id)}/video/${slugify(video.title,video.id)}`
          : `/channel/${slugify(channel.name,channel.id)}/video/${slugify(video.title,video.id)}`
      );
    } else {
      if (isFromCreator) {
        router.push(
          {
            pathname: `/creator/${slugify(AsID,video.video_creator_id)}/channel/${slugify(channel.name,channel.id)}/video/${slugify(video.title,video.id)}`,
            query: {
              // creator_id:AsID,
              // channel_id:channelId,

              video_id: video.id,
              video_name: video.title,

              // Add other relevant details as needed
            },
          },
          `/creator/${slugify(AsID,video.video_creator_id)}/channel/${slugify(channel.name,channel.id)}/video/${slugify(video.title,video.id)}`, // This is the URL that will be shown in the browser
          { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      } else {
        router.push(
          {
            pathname: `/channel/${slugify(channel.name,channel.id)}/video/${slugify(video.title,video.id)}`,
            query: {
              video_id: video.id,
              video_name: video.title,

              // Add other relevant details as needed
            },
          },
          `/channel/${slugify(channel.name,channel.id)}/video/${slugify(video.title,video.id)}`, // This is the URL that will be shown in the browser
          { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      }
    }
  };

  const rowChannelClick = (video) => {
    if (video?.privacy_type !== "public" && account_type === "" && channel?.creator_id !== userData.id) {
      onOpenModal();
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

  const rowCreatorClick = (e, video) => {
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
  return loading ?
  <ChannelInsideDetialsLoader /> : featuredData?.length > 0 ? (
    <div className="sm:px-8 px-3 bg-[#FFBF170F] py-3">
      <div className="text-black font-bold text-[20px]">
        Included in Membership
      </div>

        <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 max-h-[1048px] overflow-y-auto no-scrollbar mb-[5px] pb-8">
          {featuredData?.map((video: any, index: any) => (
            //@ts-ignore
            <div key={index} className=" cursor-pointer">
              <VideoCard
                video={video}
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
        Included in Membership
      </div>
      <div className="mt-4 mb-6">
        <NodataImage message="No videos found." />
      </div>
    </div>
  ) : (
    <></>
  );
};

export default Membership;
