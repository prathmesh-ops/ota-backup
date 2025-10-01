// @ts-nocheck
/* eslint-disable */
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useState, useEffect, useRef } from "react";
import { Search, GripVertical, Check, Plus } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Droppable, Draggable } from "react-beautiful-dnd";
import dynamic from "next/dynamic";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { useRouter } from "next/router";
import Api from "@/services/ApiServices";
const DraggableVideoList = dynamic(() => import("./draggableVideoList"), {
  ssr: false,
});
const DragDropContext = dynamic(
  () => import("react-beautiful-dnd").then((mod: any) => mod.DragDropContext),
  { ssr: false }
);
interface Video {
  id: string;
  title: string;
  type: "free" | "membership" | "exclusive";
  price?: string;
  
}

interface MultiSelectPopupProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (title: string, selectedVideos: string[]) => void;
  creatorId: any;
  channelId: any;
  playListId: any;
}

const SAMPLE_VIDEOS: Video[] = [
  { id: "1", title: "How to Become a Real Estate", type: "free" },
  { id: "2", title: "How to Become a Real Estate", type: "membership" },
  {
    id: "3",
    title: "How to Become a Real Estate",
    type: "exclusive",
    price: "$60.99",
  },
  { id: "4", title: "How to Become a Real Estate", type: "free" },
  { id: "5", title: "How to Become a Real Estate", type: "membership" },
];

export function MultiSelectPopup({
  open,
  onOpenChange,
  onSubmit,
  creatorId,
  channelId,
  playListId
}: MultiSelectPopupProps) {
  const router = useRouter();
  const { id } = router.query;
  const [playlistTitle, setPlaylistTitle] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVideos, setSelectedVideos] = useState<string[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [searchResults, setSearchResults] = useState<Video[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const observer = useRef(null);
  const [scrollLoading, setScrollLoading] = useState(false);
  const [videosList, setVideosList] = useState<any[]>([]);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFirstRender, setIsFirstRender] = useState<boolean>(false);
  const fetchVideos = async (search = false, append = false) => {
    if (search) setSearchLoading(true);
    else if (append) setScrollLoading(true);
    else setLoading(true);

    try {
      const response = await Api.getListSeriesListPublic({
        page: 1,
        channel_id: channelId,
        series_id: playListId,
      });

      if (response.status) {
        const data = response.data.videoseries;
setVideosList(data)
      } else {
        console.error(
          "Error fetching channels:response.data.message",
          response.data
        );
        if (search) {
          setVideosList([]);
        }
      }
    } catch (error) {

    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setIsMounted(true);
    fetchVideos();
  }, []);

  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchVideos(true);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      fetchVideos();
    }
  }, [searchQuery]);

  const handleSubmit = () => {
    onSubmit(playlistTitle, selectedVideos);
    onOpenChange(false);
    setPlaylistTitle("");
    setSelectedVideos([]);
  };

  const handleVideoToggle = (videoId: string) => {
    setSelectedVideos((prev) =>
      prev.includes(videoId)
        ? prev.filter((id) => id !== videoId)
        : [...prev, videoId]
    );
  };

  const handleDragEnd = (result: any) => {
    if (!result.destination) return;

    const items = Array.from(selectedVideos);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setSelectedVideos(items);
  };

  const selectedVideoObjects = selectedVideos.map(
    (id) => videosList.find((v) => v.id === id)!
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[800px] gap-6">
        <DialogHeader className="border-b border-[#DBDBDB] py-3 px-6">
          <DialogTitle className="text-[24px] text-[#111827] font-semibold">
            Update Playlist
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 px-6 min-h-[400px]">
          <div className="space-y-1">
            <label
              htmlFor="title"
              className="text-[13px] text-[#374151] font-medium"
            >
              Playlist Title
            </label>
            <Input
              id="title"
              value={playlistTitle}
              onChange={(e) => setPlaylistTitle(e.target.value)}
              placeholder="Introduction to Commercial Real Estate"
              className="h-[42px]"
            />
          </div>
          <div className="space-y-1 w-full">
            <label className="text-[13px] text-[#374151] font-medium">
              Add Videos
            </label>
            <DropdownMenu
              open={isDropdownOpen}
              onOpenChange={setIsDropdownOpen}
            >
              <DropdownMenuTrigger asChild>
                <div className="relative">
                  <Input
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setIsDropdownOpen(true);
                    }}
                    onClick={() => setIsDropdownOpen(true)}
                    placeholder="Search for Videos"
                    className="h-11 pl-10 transition-all duration-200 focus:ring-2 focus:ring-offset-2"
                  />
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                </div>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="min-w-[750px] max-h-[300px] overflow-y-auto p-0 bg-white shadow-xl border rounded-lg"
                align="start"
              >
                <div className="divide-y">
                  {videosList?.map((video) => {
                    const isSelected = selectedVideoObjects.includes(video.id);
                    return (
                      <div
                        key={video.id}
                        onClick={() => handleVideoToggle(video.id)}
                        className={`flex items-center gap-3 p-3 transition-all duration-200 cursor-pointer group
                          ${isSelected ? "bg-gray-50" : "hover:bg-gray-50"}`}
                      >
                        <Button
                          variant="outline"
                          size="icon"
                          className={`transition-all w-4 h-4 duration-200 ${
                            isSelected
                              ? "opacity-100 text-blue-500"
                              : "opacity-0 group-hover:opacity-100"
                          }`}
                        >
                          {isSelected ? (
                            <Check className="h-4 w-4 text-[#D71E3A]" />
                          ) : (
                            <Plus className="h-4 w-4 text-[#D71E3A]" />
                          )}
                        </Button>
                        <div className="h-10 w-10 bg-gray-100 rounded flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{video.title}</p>
                          <p className="text-sm text-gray-500">
                            {video.type === "free" && "Free"}
                            {video.type === "membership" &&
                              "Included in Membership"}
                            {video.type === "exclusive" &&
                              `Exclusive ${video.price}`}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                  {searchResults.length === 0 && (
                    <div className="p-6 text-center text-gray-500">
                      {searchQuery ? "No videos found" : "No videos available"}
                    </div>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {selectedVideoObjects.length > 0 && (
            <div className="space-y-1">
              <label className="text-[13px] text-[#374151] font-medium">
                Selected Videos
              </label>
              {isMounted && (
                <DragDropContext onDragEnd={handleDragEnd}>
                  <DraggableVideoList
                    videos={selectedVideoObjects}
                    onRemove={handleVideoToggle}
                  />
                </DragDropContext>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 mb-4 px-4 border-t border-[#DBDBDB] pt-4">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-[38px] w-[81px]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!playlistTitle || selectedVideos.length === 0}
            className="h-[38px] w-[131px] bg-[#DC2626]"
          >
            Create Playlist
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
