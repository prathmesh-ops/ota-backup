import { useCallback, useState } from "react";
import Image from "next/image";
import { Badge } from "../ui/badge";
import checkAndConvertTime from "@/constants/utils/time";
import router from "next/router";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import { formatText, slugify } from "@/utils/text_utils";
const HorizontalVideoCard = ({
  video,
  isBlog = false,
}: {
  video: any;
  isBlog?: any;
}) => {
  const updateVideoId = (newVideoId: any) => {
    router.push({
      pathname: router.pathname,
      query: { ...router.query, video_id: newVideoId.video_id },
    });
  };

  // router.push(
  //     {
  //       pathname: `/channel/${slugify(channel.name,channel.id)}`,
  //       query: {
  //         channel_id: channel.id,
  //         channel_name: channel.name,

  //         // Add other relevant details as needed
  //       },
  //     },
  //     `/channel/${slugify(channel.name,channel.id)}` // This is the URL that will be shown in the browser
  //     // { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
  //   );
  const handleVideoClick = useCallback(() => {
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };
    const currentPath = router.asPath;
    const newVideoId = video?.id;
    // if (video?.privacy_type !== "public" && account_type === "" && !userData) {
    //   setShowAuthModal(true);
    //   setCallbackUrl(`/video/${video.id}`);
    // } else {
    if (router.pathname.includes("/help-desk")) {
      router.push(
        {
          pathname: `/help-desk/video/${slugify(video.title, video.id)}`,
          query: {
            video_id: video.id,
            video_name: video.title,

            // Add other relevant details as needed
          },
        },
        `/help-desk/video/${slugify(video.title, video.id)}`, // This is the URL that will be shown in the browser
        { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
      );
    } else if (isBlog) {
      if (getAccountType() === ACCOUNT_TYPE.CREATOR) {
        router.push(
          {
            pathname: `/channel/${slugify(
              video.channel_name,
              video.channel_id
            )}/video/${slugify(video.title, video.id)}`,
            query: {
              channel_id: video.channel_id,
              channel_name: video.channel_name,
              video_id: video.id,
              video_name: video.title,
            },
          },
          `/channel/${slugify(
            video.channel_name,
            video.channel_id
          )}/video/${slugify(video.title, video.id)}`
          // { shallow: true }
        );
      } else if (getAccountType() === ACCOUNT_TYPE.ADMIN) {
        router.push(
          {
            pathname: `/admin/channel/${video.channel_id}/video/${video.id}`,
            query: {
              admin_channel_id: video.channel_id,
              admin_channel_name: video.channel_name,
              admin_video_id: video.id,
              admin_video_name: video.title,
            },
          },
          `/admin/channel/${video.channel_id}/video/${video.id}`
        );
      } else {
        router.push(
          {
            pathname: `/video/${slugify(video.title, video.id)}`,
            query: {
              video_id: video.id,
              video_name: video.title,
            },
          },
          `/video/${slugify(video.title, video.id)}`
          // { shallow: true }
        );
      }
    } else if (currentPath.includes("/playlist")) {
      updateVideoId(video);
    } else {
      if (getAccountType() === ACCOUNT_TYPE.ADMIN) {
        router.push(
          {
            pathname: `/admin/channel/${video.channel_id}/video/${video.id}`,
            query: {
              admin_channel_id: video.channel_id,
              admin_channel_name: video.channel_name,
              admin_video_id: video.id,
              admin_video_name: video.title,
            },
          },
          `/admin/channel/${video.channel_id}/video/${video.id}`
        );
      } else {
        const updatedPath = currentPath.replace(
          /\/video\/[^/]+$/,
          `/video/${slugify(video.title, video.id)}`
        );
        router.push(
          {
            pathname: `${updatedPath}`,
            query: queryParams,
          },
          `${updatedPath}`,
          { shallow: true }
        );
      }
    }
  }, [video.id]);
  const statusClasses: { [key: string]: string } = {
    free: "bg-green-100 text-green-600 hover:bg-green-100 hover:text-green-600",
    membership:
      "bg-purple-100 text-purple-600 hover:bg-purple-100 hover:text-purple-600",
    hidden: "bg-gray-100 text-gray-600",
    exclusive:
      "bg-blue-100 text-blue-600 hover:bg-blue-100 hover:text-blue-600",
  };

  const fallbackUrl = "/images/ontrack_logo.png";

  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    // If it's not absolute, return the fallback
    return fallbackUrl;
  };

  const [imageSrc, setImageSrc] = useState(
    validateUrl(
      video?.thumbnail_url
        ? video?.thumbnail_url
        : video.playbackInfo?.playback_id
        ? !video.playbackInfo.is_drm
          ? `https://image.mux.com/${video.playbackInfo.playback_id}/animated.gif`
          : `https://image.mux.com/${video.playbackInfo.playback_id}/animated.gif?token=${video.playbackInfo.gif_token}`
        : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png"
    )
  );
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };

  return (
    <div
      onClick={handleVideoClick}
      className="flex items-center space-x-4 h-[100px] transition-all duration-200 hover:bg-accent group cursor-pointer animate-fade-in p-4"
    >
      <div className="relative flex-shrink-0">
        {/* <Image
          src={imageSrc}
          alt={video.title}
          className="h-[64px] relative w-[92px] object-cover rounded-xl"
          loading="lazy"
        /> */}

        <Image
          src={imageSrc}
          alt="Channel Thumbnail"
          className={`h-[75px] relative w-[100px] bg-gray-100 rounded-lg ${
            imageSrc === fallbackUrl ? "object-contain" : "object-cover"
          }`}
          width={100}
          height={90}
          onError={handleImageError}
        />
      </div>

      <div className="flex flex-col justify-start h-full min-w-0 gap-[5px]">
        <div className="flex items-start gap-2">
          <h3 className="text-[14px] font-semibold leading-5 group-hover:text-primary transition-colors line-clamp-1 text-ellipsis capitalize">
            {video.title}
          </h3>
        </div>
        <div className=" text-[12px] flex flex-row items-center gap-1 text-ellipsis line-clamp-1 ">
          <span className="text-[#4B5563] text-[13px] min-w-fit">
            {checkAndConvertTime(video?.duration)}
          </span>
          <span className="text-[10px]">|</span>
          <span className=" text-sm min-w-fit flex flex-row gap-[2px] ">
            <span className="text-[#4B5563] text-[13px] ">Channel: </span>
            <span className="text-[#000000] text-[14px] text-ellipsis line-clamp-1 font-medium w-[130px]">
              {video.channel_name}
            </span>
          </span>
        </div>
        {video.access_type !== "free" && (
          <div className="">
            <Badge
              // variant={video.badge.variant}
              className={` rounded-xl font-normal capitalize ${
                statusClasses[(video?.access_type || "Free").toLowerCase()]
              }`}
            >
              {video.access_type}
            </Badge>
          </div>
        )}
      </div>
    </div>
  );
};

export default HorizontalVideoCard;
