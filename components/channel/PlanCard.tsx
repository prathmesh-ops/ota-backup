import { Button } from "@/components/ui/button";
import Crown from "../../public/images/crown.svg";
import { getAccountInfo } from "@/constants/utils/apiUtils";

interface PlanCardProps {
  planName: string;
  nextBilling: string;
  onCancel: () => void;
  onChange: () => void;
}

const PlanCard = ({ planName, nextBilling, onCancel, onChange }: PlanCardProps) => {
  const updatedAt = nextBilling;
const date = new Date(updatedAt);

// Add one month
date.setMonth(date.getMonth() + 1);

// Format the date as "DD MMM YYYY"
const formattedDate = date.toLocaleDateString("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});
  return (
    <div className="bg-[#D71E3A0F] p-3 rounded-xl px-5 mb-4 shadow-sm max-w-xl w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1 flex flex-row justify-center gap-2 items-center">
        <Crown className="w-[45px] h-[45px]" alt="crown" />
          <h2 className="text-lg font-semibold text-foreground ">
            You are on {planName}
          </h2>
          <p className="text-sm text-gray-600">
            {/* Next billing on {formattedDate} */}
          </p>
        </div>
        <div>

        </div>
        {/* <div className="flex gap-3 w-full sm:w-auto">
          <Button
            variant="outline"
            className="flex-1 sm:flex-none hover:bg-gray-50"
            onClick={onCancel}
          >
            Cancel Plan
          </Button>
            </div> */}
          {//@ts-ignore
                           (getAccountInfo()?.plan_name==="Protostar Creator Plan"||getAccountInfo()?.plan_name==="Super Star Plan")&& <Button
            className="flex-1 sm:flex-none bg-primary hover:bg-primary/90"
            onClick={onChange}
          >
            Upgrade
          </Button>}
      </div>
    </div>
  );
};

export default PlanCard;