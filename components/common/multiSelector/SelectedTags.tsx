import { XIcon } from "lucide-react";

interface SelectedTagsDisplayProps {
  selectedTags: string[];
  onRemove: (tag: string) => void;
}

export const SelectedTagsDisplay = ({
  selectedTags,
  onRemove,
}: SelectedTagsDisplayProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2 p-1">
      {selectedTags.map((tag) => (
        <div
          key={tag}
          className="flex items-center gap-1 rounded bg-muted px-2 py-1 text-sm"
        >
          {tag}
          <button type="button" onClick={() => onRemove(tag)}>
            <XIcon className="h-3.5 w-3.5 text-muted-foreground" />
          </button>
        </div>
      ))}
    </div>
  );
};
