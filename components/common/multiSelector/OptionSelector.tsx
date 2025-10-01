import { Input } from "@/components/ui/input";

interface OptionSelectorProps {
  inputValue: string;
  onInputChange: (val: string) => void;
  onFocus: () => void;
  options: string[];
  selectedTags: string[];
  onSelect: (option: string) => void;
}

export const OptionSelector = ({
  inputValue,
  onInputChange,
  onFocus,
  options,
  selectedTags,
  onSelect,
}: OptionSelectorProps) => {
  const filteredOptions = options.filter(
    (opt) => !selectedTags.includes(opt) && opt.toLowerCase().includes(inputValue.toLowerCase())
  );

  return (
    <div className="relative w-full">
      <Input
        placeholder="Type to search..."
        value={inputValue}
        onChange={(e) => onInputChange(e.target.value)}
        onFocus={onFocus}
        className="w-full border-none shadow-none focus-visible:ring-0 focus-visible:ring-transparent"
      />

      {filteredOptions.length > 0 && (
        <ul className="absolute left-0 top-full z-10 mt-1 w-full rounded-md border bg-popover text-sm shadow-md">
          {filteredOptions.map((option) => (
            <li
              key={option}
              className="cursor-pointer px-4 py-2 hover:bg-muted"
              onClick={() => onSelect(option)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
