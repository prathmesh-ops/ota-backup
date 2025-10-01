import React from 'react';
import { Button } from "@/components/ui/button";

interface FeatureCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  buttonText: string;
  onClick?: any;
}

export default function FeatureCard({ icon, title, description, buttonText, onClick }: FeatureCardProps) {
  const isCursorEnabled = buttonText === "Go to Channels" || buttonText === "Go to Profile";

  return (
    <div className="bg-white p-4 rounded-xl border-[1.05px] border-[#E8E8E8] flex flex-col">
      <div className="w-12 h-12 mb-4 rounded-lg flex items-center justify-center bg-[#fdf4f5] text-[#D6193F]">
        {icon}
      </div>
      <h3 className="font-semibold mb-2 text-[18px]">{title}</h3>
      <p className="text-[15px] text-[#4B5563] font-normal  mb-4 flex-grow ">{description}</p>
      <div className='w-full flex justify-end'>

      <Button
        onClick={onClick}
        variant="outline"
        className="p-2 !px-4 rounded-lg w-fit !h-fit min-w-28 font-medium text-xs font-inter cursor-pointer"
      >
        {buttonText}
      </Button>
      </div>
    </div>
  
  );
}