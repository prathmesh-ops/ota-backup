import React from "react";
import { cn } from "@/lib/utils";

interface PlanHighlightProps {
  className?: string;
}

const PlanHighlight: React.FC<PlanHighlightProps> = ({ className }) => {
  return (
    <div
      className={cn(
        "absolute -top-3 right-6 bg-white text-black border px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase animate-pulse shadow-md",
        className
      )}
    >
      Most Popular
    </div>
  );
};

export default PlanHighlight;
