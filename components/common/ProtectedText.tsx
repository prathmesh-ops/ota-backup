import React, { useState } from 'react';
import { Lock, Unlock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProtectedTextProps {
  children: React.ReactNode;
  className?: string;
  defaultLocked?: boolean;
  lockIconSize?: number;
  customUnlockText?: string;
  onClickIcon?:any;
}

export const ProtectedText: React.FC<ProtectedTextProps> = ({
  children,
  className,
  defaultLocked = true,
  lockIconSize = 22,
  customUnlockText,
  onClickIcon
}) => {
  const [isLocked, setIsLocked] = useState(defaultLocked);

  const handleToggleLock = () => {
    setIsLocked(!isLocked);
  };

  return (
    <div 
      className={cn(
        "lock-container group relative w-full max-w-full",
        isLocked ? "cursor-pointer" : "",
        className
      )}
      onClick={isLocked ? onClickIcon : undefined}
    >
      {/* The actual content */}
      <div 
        className={cn(
          "transition-all duration-500 ease-in-out items-center justify-center flex",
          isLocked ? "text-protect-blur select-none" : "animate-blur-out"
        )}
      >
        {children}
      </div>
      
      {/* Lock overlay */}
      <div 
        className={cn(
          "lock-overlay h-full w-full",
          isLocked 
            ? "opacity-100 pointer-events-auto" 
            : "opacity-0 pointer-events-none"
        )}
      >
        <div className="transform transition-transform duration-300 ease-out group-hover:scale-110">
          <div className="relative">
            <div className="absolute h-full rounded-full animate-pulse-subtle"></div>
            <div className=" backdrop-blur-sm text-black bg-white h-5 px-4 py-2 rounded-full flex items-center gap-2 shadow-lg border border-gray-500">
              <Lock size={lockIconSize} className="text-black" />
              {/* <span className="text-sm font-medium">
                {customUnlockText || ""}
              </span> */}
            </div>
          </div>
        </div>
      </div>
      
     
    </div>
  );
};

export default ProtectedText;