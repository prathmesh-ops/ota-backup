//@ts-nocheck
import timeAgo from "@/constants/utils/date";
import Api from "@/services/ApiServices";
import { Dot, Play } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";
import Loader from "../common/Loader";
import VideoCardLoader from "../skelton_loader/VideoCardLoader";
import DynamicHTML from "../channel/dynamicHtml";
import { formatText } from "@/utils/text_utils";
import slugify from "@sindresorhus/slugify";

const Featured = ({ channel, channelId, searchQuery, onOpenModal }: any) => {
  const router = useRouter();
  const [featuredData, setFeaturedData] = useState({});
  const [loading, setLoading] = useState<boolean>(true);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const [imageSrc, setImageSrc] = useState("");
  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    } else {
      return fallbackUrl;
    }
    // If it's not absolute, return the fallback
  };
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  const rowClick = () => {
    if (
      (channel?.privacy_type === "private" ||
        channel?.privacy_type === "public") &&
      channel?.is_purchased === false &&
      channel?.creator_id !== userData.id
    ) {
      onOpenModal();
    } else {
      router.push(
        {
          pathname: `/channel/${slugify(channel.name,channel.id)}/video/${slugify(featuredData.title,featuredData?.id)}`,
          query: {
            video_id: featuredData.id,
            video_name: featuredData.title,

            // Add other relevant details as needed
          },
        },
        `/channel/${slugify(channel.name,channel.id)}/video/${slugify(featuredData.title,featuredData?.id)}`, // This is the URL that will be shown in the browser
        { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
      );
    }
  };
  const fetchVideoList = async () => {
    const data = {
      page: 1,
      limit: 10,
      search_key: searchQuery ? searchQuery : "",
      channel_id: channel.id,
      is_featured: true,
    };
    const featured = await Api.getPublicVideos(data);
    setFeaturedData(featured.data.videos?.[0]);
    setLoading(false);
  };
  useEffect(() => {
    setLoading(true);
    fetchVideoList();
  }, []);
  useEffect(() => {
    setImageSrc(
      validateUrl(featuredData?.thumbnail_url
        ? featuredData?.thumbnail_url
        : featuredData?.playbackInfo?.playback_id
        ? 
            !featuredData.playbackInfo.is_drm
              ? `https://image.mux.com/${featuredData.playbackInfo.playback_id}/animated.gif`
              : `https://image.mux.com/${featuredData.playbackInfo.playback_id}/animated.gif?token=${featuredData.playbackInfo.gif_token}`
        : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png")
    );
  }, [featuredData]);
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchVideoList(searchQuery);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      fetchVideoList();
    }
  }, [searchQuery]);
  return loading ? (
    <VideoCardLoader />
  ) : (
    featuredData && (
      <div>
        <div className=" sm:px-6 px-3 py-4">
          <div className=" mx-auto flex sm:flex-row flex-col gap-9 items-start">
            <div className="sm:aspect-[16/9]">
              <div
                onClick={rowClick}
                className="relative group sm:!w-[350px] w-full cursor-pointer rounded-lg overflow-hidden"
              >
                <Image
                  src={imageSrc}
                  alt={featuredData.title}
                  onError={handleImageError}
                  width={380}
                  height={203}
                  className="sm:!w-[380px] !w-full !h-[203px] object-cover rounded-xl transition-transform duration-300 group-hover:scale-105"
                />
               
              </div>
            </div>

            <div className="flex flex-col items-start">
              <div
                onClick={rowClick}
                className="text-[20px] font-semibold text-[#202020] cursor-pointer"
              >
                {featuredData.title}
              </div>
              <div className="text-[#8B6DFF] flex flex-row items-center text-[12px] font-medium -ml-3">
                {" "}
                <Dot size={35} className="" />{" "}
                <div className="-ml-2">Featured Video</div>
              </div>
              <div className="flex items-center gap-2 text-[14px] text-[#444444]">
                {/* <span>
                  {featuredData.views === 0
                    ? 0
                    : (featuredData.views / 1000).toFixed(0) + "k"}{" "}
                  Views
                </span>
                <span>•</span> */}
                {/* <span>{timeAgo(featuredData.created_at)}</span> */}
              </div>
              <p className="text-[#666666] leading-relaxed text-[14px] font-medium mt-2 pr-3 line-clamp-2">
                <DynamicHTML htmlContent={featuredData.description} />
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  );
};

export default Featured;
