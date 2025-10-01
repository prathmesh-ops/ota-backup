// @ts-nocheck
/* eslint-disable */
import React from "react";
import { Droppable, Draggable } from "react-beautiful-dnd";
import { GripVertical, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { statusClasses, VideoItem } from "./multiSelectPopup";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";

interface DraggableVideoListProps {
  videos: VideoItem[];
  onRemove: (video: VideoItem) => void;
}

const DraggableVideoList = ({ videos, onRemove }: DraggableVideoListProps) => {
  return (
    <Droppable droppableId="selected-videos">
      {(provided) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className="space-y-2 my-3 w-full overflow-y-auto relative"
        >
          {videos.map((video, index) => {
            const draggableId = String(video.id);

            return (
              <Draggable key={draggableId} draggableId={draggableId} index={index}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.draggableProps}
                    {...provided.dragHandleProps}
                    style={{
                      ...provided.draggableProps.style,
                      width: "100%",
                      boxSizing: "border-box",
                    }}
                    className={cn(
                      "flex items-center gap-3 p-3 bg-white border rounded-lg",
                      snapshot.isDragging ? "shadow-lg ring-2 ring-primary/10 !left-0  transform-none" : "hover:bg-gray-50"
                    )}
                  >
                    <div className="cursor-grab active:cursor-grabbing">
                      <GripVertical className="h-5 w-5 text-gray-400" />
                    </div>

                    {video.mux_gif_url && (
                      <div className="rounded-md overflow-hidden w-20 h-14 flex-shrink-0">
                        <img src={video.mux_gif_url} alt={video.title} className="w-full h-full object-cover" loading="lazy" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{video.title}</p>
                      <Badge className={cn("mt-1 rounded-full text-xs capitalize", statusClasses[video.access_type?.toLowerCase() || "free"])}>
                        {video.access_type}
                      </Badge>
                    </div>

                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onRemove(video)}
                      className="text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-full h-8 w-8 transition-all duration-200"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </Draggable>
            );
          })}
          {provided.placeholder}

          {videos.length === 0 && (
            <div className="text-center py-8 border border-dashed rounded-lg bg-gray-50">
              <p className="text-gray-500">No videos selected</p>
            </div>
          )}
        </div>
      )}
    </Droppable>
  );
};

export default DraggableVideoList;
