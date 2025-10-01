import VideoPlayListCard from "@/components/cards-layout/VideoPlayListCard";
import ColorExtractorImage from "@/components/common/colourExtractedFromImage";
import { Button } from "@/components/ui/button";
import { useColorGradient } from "@/constants/utils/colourGradient";
import { formatText, slugify } from "@/utils/text_utils";
import { Play } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";

const PlayListDetails = ({ videoList, seriesDetails }: any) => {
  const [extractedColors, setExtractedColors] = useState<string[]>([]);
  const { gradient, dominantColor } = useColorGradient(extractedColors);
  const [isColorVisible, setIsColorVisible] = useState(false);
  const [seriesInfo,setSeriesInfo]=useState<any>({})
  const fallbackUrl = "https://image.mux.com/Zogme7rGap01YKzXtHsDh5u35aB02RFkXuGTPbXZC101x00/animated.gif"; // Online placeholder image URL

  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    // If it's not absolute, return the fallback
    return fallbackUrl;
  };
    const [imageSrc, setImageSrc] = useState(validateUrl(videoList?.[0]?.mux_gif_url));
  
  const router = useRouter();
  const { playListId } = router.query;
  const handleColorsExtracted = (colors: string[]) => {
    setExtractedColors(colors);
    setIsColorVisible(true);
  };
  
  useEffect(()=>{
    setSeriesInfo(seriesDetails)
  },[])
  return (
    <div>
      <div className="text-[#ffffff] text-[20px] font-semibold tracking-wider py-4">
        {seriesInfo?.series_info?.series_name}
      </div>

      <div className="bg-white rounded-xl p-4">
        <div className="flex flex-row h-[calc(100vh-230px)]">
          <div
            className="flex flex-row w-[360px] p-6 h-full rounded-xl"
            style={{ background: isColorVisible ? gradient : "#ffffff" }}
          >
            <div>
              <div>
                <ColorExtractorImage
                  alt="Image for color extraction"
                  src={imageSrc}
                  // src="https://image.mux.com/Zogme7rGap01YKzXtHsDh5u35aB02RFkXuGTPbXZC101x00/animated.gif"

                  width={300}
                  height={200}
                  className="!w-[300px] h-[114px] object-cover rounded-xl cursor-pointer shadow-lg"
                  onColorsExtracted={handleColorsExtracted}
                />
              </div>
              <div className="flex flex-col mt-3 gap-2">
                <div
                  className=" text-[20px] font-semibold text-[#ffffff]"
                  style={{ color: isColorVisible ? gradient : "#ffffff" }}
                >
                  {seriesInfo?.series_info?.series_name}
                </div>
                <div className="flex flex-row gap-4 text-[#ffffff]">
                  <div style={{ color: isColorVisible ? gradient : "#ffffff" }}>
                    <span
                      className={`text-[13px] font-medium px-2 py-1 rounded-xl text-center leading-3 bg-green-100 text-green-600
              `}
                    >
                      Playlist
                    </span>
                  </div>
                  <div style={{ color: isColorVisible ? gradient : "#ffffff" }}>
                    {seriesInfo?.total} Videos
                  </div>
                </div>
                <div>
                  <Button onClick={() =>
                      router.push(
                        {
                          pathname: `/channel/${slugify(seriesInfo?.series_info?.channel_name,videoList?.[0]?.channel_id)}/playlist/${slugify(seriesInfo?.series_info?.series_name,seriesInfo?.series_info?.series__id)}?video_id=${slugify(videoList?.[0]?.title,videoList?.[0]?.video_id)}`,
                          query: {
                            channel_id: videoList?.[0]?.channel_id,
                            channel_name: seriesInfo?.series_info?.channel_name,
                            series_id: seriesInfo?.series_info?.series_id,
                            series_name: seriesInfo?.series_info?.series_name,
                          },
                        },
                        `/channel/${slugify(seriesInfo?.series_info?.channel_name,videoList?.[0]?.channel_id)}/playlist/${slugify(seriesInfo?.series_info?.series_name,seriesInfo?.series_info?.series__id)}?video_id=${slugify(videoList?.[0]?.title,videoList?.[0]?.video_id)}`,
                        { shallow: true }
                      )
                    } className="mt-4 rounded-2xl"><Play /> Play All</Button>
                </div>
              </div>
            </div>

            <div></div>
          </div>
          <div className="h-full overflow-y-auto w-full px-6">
            {videoList?.map((channel: any, index: number) => {
              return (
                <div
                  key={channel.id}
                  className="border-b flex flex-row items-center gap-4 border-[#E5E7EB] px-5 hover:bg-slate-50"
                >
                  <div>{index + 1}</div>
                  <VideoPlayListCard
                    channel={channel}
                    handleClick={() =>
                      router.push(
                        {
                          pathname: `/channel/${slugify(seriesInfo?.series_info?.channel_name,videoList?.[0]?.channel_id)}/playlist/${slugify(seriesInfo?.series_info?.series_name,seriesInfo?.series_info?.series__id)}?video_id=${slugify(channel?.title,channel?.video_id)}`,
                          query: {
                            channel_id: channel?.channel_id,
                            channel_name: seriesInfo?.series_info?.channel_name,
                            series_id: seriesInfo?.series_info?.series_id,
                            series_name: seriesInfo?.series_info?.series_name,
                          },
                        },
                        `/channel/${slugify(seriesInfo?.series_info?.channel_name,videoList?.[0]?.channel_id)}/playlist/${slugify(seriesInfo?.series_info?.series_name,seriesInfo?.series_info?.series__id)}?video_id=${slugify(channel?.title,channel?.video_id)}`,
                        { shallow: true }
                      )
                    }
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PlayListDetails;
