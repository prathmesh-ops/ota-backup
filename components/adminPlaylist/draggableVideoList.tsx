//@ts-nocheck
import { Droppable, Draggable } from "react-beautiful-dnd";
import { GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Video {
  id: string;
  title: string;
  type: "free" | "membership" | "exclusive";
  price?: string;
}

interface DraggableVideoListProps {
  videos: Video[];
  onRemove: (id: string) => void;
}

export default function DraggableVideoList({ videos, onRemove }: DraggableVideoListProps) {
  return (
    <Droppable droppableId="selected-videos">
      {(provided) => (
        <div
          {...provided.droppableProps}
          ref={provided.innerRef}
          className="border rounded-lg overflow-hidden"
        >
          {videos.map((video, index) => (
            <Draggable key={video.id} draggableId={`${video.id}`} index={index}>
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.draggableProps}
                  className="flex items-center gap-4 p-4 bg-white border-b last:border-b-0 hover:bg-gray-50"
                >
                  <div {...provided.dragHandleProps} className="cursor-grab">
                    <GripVertical className="h-5 w-5 text-gray-400" />
                  </div>
                  <div className="h-12 w-12 bg-gray-100 rounded flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{video.title}</p>
                    <p className="text-sm text-gray-500">
                      {video.type === "free" && "Free"}
                      {video.type === "membership" && "Included in Membership"}
                      {video.type === "exclusive" && `Exclusive ${video.price}`}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(video.id)}
                    className="text-red-500 hover:text-red-600 hover:bg-red-50"
                  >
                    Remove
                  </Button>
                </div>
              )}
            </Draggable>
          ))}
          {provided.placeholder}
        </div>
      )}
    </Droppable>
  );
}
