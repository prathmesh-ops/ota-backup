// @ts-nocheck
/* eslint-disable */
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import Loader from "../common/Loader";
import { useGlobal } from "@/context/gloabl-context";
import Image from "next/image";

const SeriesPopUp = ({ channelId, playListId, open, onOpenChange }: any) => {
  const [series, setSeries] = useState([]);
  const [loading, setLoading] = useState<boolean>(false);
  const { account_type } = useGlobal();
  const fallbackUrl = "/images/ontrack_logo.png";

  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      try {
        const response = account_type
          ? await Api.getListSeriesList({
              page: 1,
              limit: 10,
              channel_id: channelId,
              series_id: playListId?.series_id,
            })
          : await Api.getListSeriesListPublic({
              page: 1,
              limit: 10,
              channel_id: channelId,
              series_id: playListId?.series_id,
            });

        if (response.status) {
          setSeries(response.data?.videoseries || []);
        }
      } catch (error) {

        setSeries([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [channelId, playListId]);

  return (
    <div className="flex items-center justify-center bg-gray-50">
      <Dialog open={open} onOpenChange={onOpenChange}>
        {loading ? (
          <Loader />
        ) : (
          <DialogContent className="w-[700px] px-6 py-6">
            <DialogHeader className="flex flex-row items-center justify-between">
              <DialogTitle className="text-xl font-semibold">Playlist: {playListId?.series_name}</DialogTitle>
            </DialogHeader>
            <div className="mt-4 space-y-4">
              
              <div>
                <label className="text-sm font-semibold text-gray-700 block mb-2">
                  Selected Videos
                </label>
                <div className="w-full rounded-md border p-4 space-y-4">
                  {series
                    ?.sort((a, b) => a.order - b.order)
                    .map((video, index) => {
                      const imageSrc = video.mux_gif_url?.startsWith("http")
                        ? video.mux_gif_url
                        : fallbackUrl;
                      return (
                        <div
                          key={video.id}
                          className="flex items-center space-x-4 cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors border border-gray-400"
                        >
                          <div className="flex flex-row justify-center items-center">{index + 1}</div>
                          <div className="relative">
                            <Image
                              src={imageSrc}
                              alt={playListId?.series_name || "Channel"}
                              width={92}
                              height={92}
                              priority
                              onError={(e) => (e.currentTarget.src = fallbackUrl)}
                              className="mr-4 object-cover w-16 h-12 rounded-md"
                            />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-sm font-medium text-gray-900 line-clamp-2 text-ellipsis">{video.title}</h3>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  );
};

export default SeriesPopUp;
