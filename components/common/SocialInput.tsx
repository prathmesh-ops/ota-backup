import React from "react";

interface SocialInputProps {
  value: string;
  onChange: (value: string) => void;
  iconSrc: string;
  placeholder: string;
}

const SocialInput: React.FC<SocialInputProps> = ({ value, onChange, iconSrc, placeholder }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
  };

  return (
    <div className="flex items-center gap-4 mb-4">
      <svg width="40" height="40" className="flex-shrink-0">
        <image width="40" height="40" xlinkHref={iconSrc} />
      </svg>
      <div className="flex-grow">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          max={45}
          placeholder={placeholder}
          className="w-full 2xl:h-11 h-10 p-3 text-sm border border-input rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-default shadow-input"
        />
      </div>
    </div>
  );
};

export default SocialInput;
