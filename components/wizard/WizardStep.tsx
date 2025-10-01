import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface WizardStepProps {
  step: number;
  currentStep: number;
  handlesStepClick?: (step: number) => void;
  title: string;
  isLast?: boolean;
  className?: string;
  onClick:any;
}

export const WizardStep = ({ step, currentStep,handlesStepClick, title, isLast, className, }: WizardStepProps) => {
  const isActive = currentStep >= step;
  const isCompleted = currentStep > step;
  //onClick={() =>handlesStepClick(step)} 
  return (
    <div className="flex-1 relative " >
      <div className="flex flex-col items-center">
        <div
          className={cn(
            "relative w-10 h-10 rounded-full border-4 flex items-center justify-center font-semibold transition-colors duration-200 bg-white border-red-500",
            className,
            isActive
              ? "border-black bg-[#03FE83] text-black"
              : "border-black text-[#242E39]"
          )}
        >
          <div className="absolute inset-0 flex items-center justify-center z-10">
            {isCompleted ? <Check className="text-black w-5 h-5" /> : step}
          </div>
          {!isActive && (
            <div className="absolute inset-0 rounded-full border-2 border-gray-300 z-0"></div>
          )}        </div>
        <div
          className={cn(
            "mt-2 text-sm font-medium text-center",
            isActive ? "text-[#03FE83]" : "text-white"
          )}
        >
          {title}
        </div>
      </div>
      {!isLast && (
        <div
          className={cn("step-line", isCompleted && "step-line-active")}
        />
      )}
    </div>
  );
};
