import { useCallback, useState } from "react";
import Image from "next/image";
import { Badge } from "../ui/badge";
import checkAndConvertTime from "@/constants/utils/time";
import { useRouter } from "next/router";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
const HorizontalPlayListVideoCard = ({ video,handleClick }: { video: any,handleClick?:any }) => {
  const router=useRouter();
  const updateVideoId = (newVideoId:any) => {
    router.push(
      {
        pathname: router.pathname,
        query: { ...router.query, video_id:getAccountType()===ACCOUNT_TYPE.ADMIN ? newVideoId.video_id :newVideoId.title, },
      },
    );
  };
  const handleVideoClick = useCallback(() => {
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };
    const currentPath = router.asPath;
    const newVideoId=getAccountType()===ACCOUNT_TYPE.ADMIN ? video.video_id : video?.title
    // if (video?.privacy_type !== "public" && account_type === "" && !userData) {
    //   setShowAuthModal(true);
    //   setCallbackUrl(`/video/${video.id}`);
    // } else {
    if(currentPath.includes("/playlist")){
      if(handleClick){
        handleClick(video)
      }
      else{

        updateVideoId(video)
      }
    }else{

      const updatedPath = currentPath.replace(/\/video\/[^/]+$/, `/video/${newVideoId}`);
      router.push(
        {
          pathname: `${updatedPath}`,
          query: queryParams,
        },
        `${updatedPath}`,
        { shallow: true }
      );
  
    }
    

    
  }, [video.title]);
  const statusClasses: { [key: string]: string } = {
    free: "bg-green-100 hover:bg-green-100 text-green-600",
    membership: "bg-purple-100 hover:bg-purple-100 text-purple-600",
    hidden: "bg-gray-100 hover:bg-gray-100 text-gray-600",
    exclusive: "bg-blue-100 hover:bg-blue-100 text-blue-600",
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

  const [imageSrc, setImageSrc] = useState(validateUrl(video.mux_gif_url));
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  return (
    <div
      onClick={handleVideoClick}
      className="flex items-center space-x-4 h-[93px] transition-all duration-200 hover:bg-accent group cursor-pointer animate-fade-in p-4"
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
          className={`h-[64px] relative w-[92px] bg-gray-100 rounded-lg ${imageSrc === fallbackUrl ? "object-contain" : "object-cover"}`}
          width={92}
          height={64}
          onError={handleImageError}
        />
        {video.access_type !== "free" && (
          <div className="absolute bottom-[5px] left-2">
            <Badge
              // variant={video.badge.variant}
              className={` rounded-xl capitalize ${statusClasses[(video?.access_type || "Free")?.toLowerCase()]
                }`}
            >
              {video.access_type}
            </Badge>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-start h-full min-w-0 gap-[5px]">
        <div className="flex items-start gap-2">
          <h3 className="text-[14px] font-semibold leading-5 group-hover:text-primary transition-colors line-clamp-2 text-ellipsis capitalize">
            {video.title}
          </h3>

        </div>
        <div className=" text-[12px] flex flex-row items-center gap-1">
          <span className="text-[#4B5563] text-[13px] min-w-fit">{checkAndConvertTime(video?.duration)}</span><span className="text-[10px]">|</span>
         {video.channel_name && <span className=" text-sm min-w-fit flex flex-row gap-[2px]"><span className="text-[#4B5563] text-[13px] ">Channel: </span><span className="text-[#000000] text-[14px] text-ellipsis line-clamp-1 font-medium w-[130px]">{video.channel_name}</span></span>}
         {video.channels_name && <span className=" text-sm min-w-fit flex flex-row gap-[2px]"><span className="text-[#4B5563] text-[13px] ">Channel: </span><span className="text-[#000000] text-[14px] text-ellipsis line-clamp-1 font-medium w-[130px]">{video.channels_name}</span></span>}

        </div>
      </div>
    </div>
  );
};

export default HorizontalPlayListVideoCard;
