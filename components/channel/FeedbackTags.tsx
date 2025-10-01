interface FeedbackTagsProps {
    selectedTags: string[];
    onTagsChange?: (tags: string[]) => void;
    disabled?:boolean;
  }
  export function FeedbackTags({ selectedTags, onTagsChange,disabled=false }: FeedbackTagsProps) {
    const tags = ["Insightful and Valuable", "Highly Recommended Channel", "Well-Crafted Videos","Great Content, Slightly Repetitive","Average Presentation","Poor Quality Videos"];
    const toggleTag = (tag: string) => {
      if(onTagsChange){

        if (selectedTags.includes(tag)) {
          onTagsChange(selectedTags.filter((t) => t !== tag));
        } else {
          onTagsChange([...selectedTags, tag]);
        }
      }
    };
    
    return (
      <div className="flex flex-wrap gap-2 justify-center">
        {tags.map((tag) => (
          <button
            key={tag}
            onClick={() => toggleTag(tag)}
            className={`px-4 h-[30px] rounded-lg text-[12px] transition-colors ${
              selectedTags?.includes(tag) && !disabled
                ? "bg-[#DC2626] text-white"
                : "bg-[#ECECF399] text-[black] hover:bg-gray-200"
            }`}
            disabled={disabled}
          >
            {tag}
          </button>
        ))}
      </div>
    );
  }