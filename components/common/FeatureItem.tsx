import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FeatureItemProps {
  text: string;
  highlighted?: boolean;
  disabled?: boolean;
  className?: string;
}

const FeatureItem: React.FC<FeatureItemProps> = ({
  text,
  highlighted = false,
  disabled = false,
  className
}) => {
  return (
    <div className={cn("flex items-start space-x-4", className)}>
      <span className={cn(
        "mt-0.5 flex-shrink-0 rounded-full p-1",
        disabled ? "bg-gray-300 text-gray-500" : "bg-[#D71E3A33]",
        !disabled && (highlighted ? "text-white" : "text-[#D71E3A]")
      )}>
        <Check className="w-3.5 h-3.5" />
      </span>
      <span className={cn(
        "text-[15px] font-inter",
        disabled ? "text-gray-500" : (highlighted ? "text-white" : "text-[#848199]")
      )}>
        {text}
      </span>
    </div>
  );
};

export default FeatureItem;