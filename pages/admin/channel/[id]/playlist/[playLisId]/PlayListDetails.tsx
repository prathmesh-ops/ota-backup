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
  const [seriesInfo, setSeriesInfo] = useState<any>({});
  const router = useRouter();
  const { id, playLisId } = router.query;
  const handleColorsExtracted = (colors: string[]) => {
    setExtractedColors(colors);
    setIsColorVisible(true);
  };
  useEffect(() => {
    setSeriesInfo(seriesDetails);
  }, []);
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
                  src={videoList?.[0]?.playbackInfo?.thumbnail_url
                    ? videoList?.[0]?.playbackInfo?.thumbnail_url
                    : videoList?.[0]?.playbackInfo?.playback_id
                    ? 
                        !videoList?.[0]?.playbackInfo.is_drm
                          ? `https://image.mux.com/${videoList?.[0]?.playbackInfo.playback_id}/animated.gif`
                          : `https://image.mux.com/${videoList?.[0]?.playbackInfo.playback_id}/animated.gif?token=${videoList?.playbackInfo.gif_token}`
                    : "/images/ontrack_logo.png"}
                  width={300}
                  height={200}
                  className="object-contain w-full rounded-xl h-auto cursor-pointer shadow-lg"
                  onColorsExtracted={handleColorsExtracted}
                />
              </div>
              <div className="flex flex-col mt-3 gap-2">
                <div
                  className=" text-[20px] font-semibold"
                  style={{ color: isColorVisible ? gradient : "#ffffff" }}
                >
                  {seriesInfo?.series_info?.series_name}
                </div>
                <div className="flex flex-row gap-4">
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
                  <Button
                    onClick={() => {
                      router.push(
                        {
                          pathname: `/admin/channel/${videoList?.[0]?.channel_id}/playlist/${playLisId}?video_id=${videoList?.[0]?.video_id}`,
                          query: {
                            profile_channel_id: videoList?.[0]?.channel_id,
                            profile_channel_name:
                              seriesInfo?.series_info?.channel_name,
                            admin_channel_series_id: seriesInfo?.series_info?.series_id,
                            admin_channel_series_name: seriesInfo?.series_info?.series_name,
                          },
                        },
                        `/admin/channel/${videoList?.[0]?.channel_id}/playlist/${playLisId}?video_id=${videoList?.[0]?.video_id}`,
                        { shallow: true }
                      );
                    }}
                    className="mt-4 rounded-2xl"
                  >
                    <Play /> Play All
                  </Button>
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
                          pathname: `/admin/channel/${channel?.channel_id}/playlist/${playLisId}?video_id=${channel?.video_id}`,
                          query: {
                            profile_channel_id: channel?.channel_id,
                            profile_channel_name:
                              seriesInfo?.series_info?.channel_name,
                              admin_channel_series_id: seriesInfo?.series_info?.series_id,
                              admin_channel_series_name: seriesInfo?.series_info?.series_name,
                          },
                        },
                        `/admin/channel/${channel?.channel_id}/playlist/${playLisId}?video_id=${channel?.video_id}`,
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
