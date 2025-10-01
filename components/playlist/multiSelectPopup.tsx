import React, { useState, useEffect, useRef } from "react";
import { Search, Check, Plus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Api from "@/services/ApiServices";
import { cn } from "@/lib/utils";
import { toast } from "@/hooks/use-toast";
import dynamic from "next/dynamic";
import Image from "next/image";
const DraggableVideoList = dynamic(() => import("./draggableVideoList"), {
  ssr: false,
});
const DragDropContext = dynamic(
  () => import("react-beautiful-dnd").then((mod: any) => mod.DragDropContext),
  { ssr: false }
);
export interface VideoItem {
  id: string;
  video_id?: string;
  title: string;
  access_type: string;
  mux_gif_url?: string;
}
interface MultiSelectPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit?: (title: string, selectedVideos: VideoItem[]) => void;
  channelId?: any;
  playListId?: string;
}
export const statusClasses: { [key: string]: string } = {
  free: "bg-green-100 hover:bg-green-100 text-green-600",
  membership: "bg-purple-100 hover:bg-purple-100 text-purple-600",
  hidden: "bg-gray-100 text-gray-600",
  exclusive: "bg-blue-100 hover:bg-blue-100 text-blue-600",
};
export function MultiSelectPopup({
  open,
  onOpenChange,
  onSubmit,
  channelId,
  playListId,
}: MultiSelectPopupProps) {
  const [playlistTitle, setPlaylistTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideos, setSelectedVideos] = useState<VideoItem[]>([]);
  const [seriesInfo, setSeriesInfo] = useState<any>({});
  const [isMounted, setIsMounted] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [videosList, setVideosList] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event: any) {
      //@ts-ignore
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  // Function to fetch all available videos
  const fetchAllVideos = async (search = false) => {
    if (search) setSearchLoading(true);
    else setLoading(true);

    try {
      const response = await Api.getPublicVideos({
        page,
        search_key: searchQuery || "",
        channel_id: channelId.channel.id || "",
      });

      if (response.status) {
        const newVideos = response.data.videos;

        // Ensure all videos have the required properties
        const formattedVideos = newVideos.map((video: any) => ({
          ...video,
          // video_id:  video.id // Ensure video_id is always set
        }));

        setVideosList(search ? formattedVideos : formattedVideos);
        setHasMore(formattedVideos.length >= 5);
      } else {
        if (search) {
          setVideosList([]);
        }
        setHasMore(false);
      }
    } catch (error) {
      setHasMore(false);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  };

  // Function to fetch playlist details if editing an existing playlist
  const fetchPlaylistDetails = async () => {
    setLoading(true);

    try {
      const response = await Api.getListSeriesListPublic({
        channel_id: channelId.channel.id || "",
        series_id: playListId || "",
      });

      if (response.status) {
        // Ensure all videos have the required properties
        const formattedVideos = (response.data.videoseries || []).map(
          (video: any) => ({
            ...video,
            // video_id: video.video_id // Ensure video_id is always set
          })
        );

        setSelectedVideos(formattedVideos);
        setSeriesInfo(response.data);
        setPlaylistTitle(response.data?.series_info?.series_name || "");
      } else {
      }
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  // Initialize component and fetch data
  useEffect(() => {
    setIsMounted(true);

    if (open) {
      if (playListId) {
        fetchPlaylistDetails();
      } else {
        setPlaylistTitle("");
        setSelectedVideos([]);
      }

      fetchAllVideos();
    }
  }, [open, playListId]);

  // Handle search with debounce
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }

    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchAllVideos(true);
      }, 500);
      setDebounceTimeout(timeout);
    } else if (open) {
      fetchAllVideos();
    }

    return () => {
      if (debounceTimeout) {
        clearTimeout(debounceTimeout);
      }
    };
  }, [searchQuery, open]);

  // Handle submitting the playlist
  const handleSubmit = () => {
    if (onSubmit) {
      onSubmit(playlistTitle, selectedVideos);
    } else {
      // If no onSubmit prop, handle submission internally
      const playlistData = {
        title: playlistTitle,
        videos: selectedVideos.map((v) => v.id || v.video_id),
        playListId,
      };

      Api.createPlayList(playlistData)
        .then((response) => {
          if (response.status) {
            toast({
              title: playListId ? "Playlist updated" : "Playlist created",
              description: response.data.message,
            });
            onOpenChange(false);
          } else {
            toast({
              title: "Error",
              description: "Failed to save playlist",
              variant: "destructive",
            });
          }
        })
        .catch((error) => {
          toast({
            title: "Error",
            description: "Failed to save playlist",
            variant: "destructive",
          });
        });
    }

    onOpenChange(false);
  };

  // Handle video selection/deselection
  const handleVideoToggle = (video: VideoItem) => {
    // Check if the video is already selected
    const videoId = video.id || video.video_id;
    const isSelected = selectedVideos.some(
      (v) => v.id === videoId || v.video_id === videoId
    );

    if (isSelected) {
      // Remove video from selection
      setSelectedVideos(
        selectedVideos.filter((v) => v.id !== videoId && v.video_id !== videoId)
      );
    } else {
      // Add video to selection with consistent structure
      const videoToAdd: VideoItem = {
        ...video,
        id: video.id || `video-${Date.now()}`, // Ensure id is always present
        video_id: video.video_id || video.id, // Ensure video_id is always present
      };
      setSelectedVideos([...selectedVideos, videoToAdd]);
    }
  };

  // Handle drag and drop reordering
  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(selectedVideos);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSelectedVideos(items);
  };

  // Check if a video is selected
  const isVideoSelected = (video: VideoItem) => {
    return selectedVideos.some(
      (v) =>
        v.id === video.id ||
        v.video_id === video.id ||
        v.video_id === video.video_id
    );
  };
  // const isVideoSelected = selectedVideos.map(
  //   (id) => videosList.find((v:any) => v.id === id)!
  // );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[700px]  p-0 gap-0 overflow-y-auto transition-all duration-300 animate-fadeIn">
        <DialogHeader className="border-b p-6 bg-gradient-to-r from-gray-50 to-white">
          <DialogTitle className="text-2xl font-semibold">
            {playListId ? "Update" : "Create"} Playlist
          </DialogTitle>
        </DialogHeader>

        <div className="p-6  min-h-[400px] space-y-4 overflow-y-auto relative">
          <div className="space-y-1.5">
            <label
              htmlFor="title"
              className="text-sm font-medium text-gray-700"
            >
              Playlist Title
            </label>
            <Input
              id="title"
              value={playlistTitle}
              onChange={(e) => setPlaylistTitle(e.target.value)}
              placeholder="Enter playlist title..."
              className="h-11 transition-all focus:ring-2 focus:ring-offset-0"
            />
          </div>

          <div className="space-y-1.5 w-full">
            <label className="text-sm font-medium text-gray-700">
              Add Videos
            </label>

            <div className="relative">
              <Input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsDropdownOpen(true);
                }}
                onClick={() => setIsDropdownOpen(true)}
                placeholder="Search for videos..."
                className="h-11 pl-10 transition-all focus:ring-2 focus:ring-offset-0"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
            </div>
            {isDropdownOpen && (
              <div
                ref={dropdownRef}
                className="absolute z-50 mt-1 w-[650px] bg-white rounded-md shadow-lg border animate-in fade-in-0 zoom-in-95 duration-200 max-h-[300px] overflow-y-auto"
              >
                <div className="">
                  {searchLoading ? (
                    <div className="p-6 text-center">
                      <div className="animate-pulse flex flex-col items-center">
                        <div className="h-4 bg-gray-200 rounded w-1/2 mb-2.5"></div>
                        <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                      </div>
                    </div>
                  ) : videosList.length > 0 ? (
                    videosList.map((video) => (
                      <div
                        key={video.id}
                        onClick={() => handleVideoToggle(video)}
                        className={cn(
                          "flex items-center gap-3 p-3 transition-all duration-200 cursor-pointer ",
                          "hover:bg-gray-50 active:bg-gray-100",
                          isVideoSelected(video) ? "bg-gray-50" : ""
                        )}
                      >
                        <Button
                          variant="outline"
                          size="icon"
                          className={cn(
                            "transition-all w-6 h-6 duration-200 rounded-full",
                            isVideoSelected(video)
                              ? "opacity-100 border-[#D71E3A]"
                              : "opacity-70 hover:border-[#D71E3A] hover:text-[#D71E3A]"
                          )}
                        >
                          {isVideoSelected(video) ? (
                            <Check className="h-3 w-3 text-[#D71E3A]" />
                          ) : (
                            <Plus className="h-3 w-3 hover:text-[#D71E3A]" />
                          )}
                        </Button>

                        {video.mux_gif_url && (
                          <div className="rounded-md overflow-hidden w-20 h-14 flex-shrink-0">
                            <div className="relative w-full h-full">
                              <Image
                                src={video.mux_gif_url}
                                alt={video.title}
                                fill
                                className="object-cover transition-all duration-300 hover:scale-105"
                                loading="lazy"
                                unoptimized
                              />
                            </div>
                          </div>
                        )}

                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                          <p className="font-medium truncate text-sm">
                            {video.title}
                          </p>
                          <Badge
                            className={cn(
                              "w-fit rounded-full text-xs",
                              statusClasses[
                                video.access_type?.toLowerCase() || "free"
                              ]
                            )}
                          >
                            {video.access_type}
                          </Badge>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-gray-500">
                      {searchQuery ? "No videos found" : "No videos available"}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {selectedVideos.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-sm font-medium text-gray-700">
                  Selected Videos ({selectedVideos.length})
                </label>
                {selectedVideos.length > 1 && (
                  <span className="text-xs text-gray-500">Drag to reorder</span>
                )}
              </div>
              <div className="w-full overflow-hidden">
                {isMounted && (
                  //@ts-ignore
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <DraggableVideoList
                      videos={selectedVideos}
                      onRemove={handleVideoToggle}
                    />
                  </DragDropContext>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 p-4 border-t bg-gray-50">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-10 px-4 font-medium"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!playlistTitle || selectedVideos.length === 0 || loading}
            className="h-10 px-4 font-medium bg-gradient-to-r  text-white"
          >
            {playListId ? "Update" : "Create"} Playlist
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default MultiSelectPopup;
