import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getAccountInfo } from "@/constants/utils/apiUtils";
import { getFutureDateFormatted } from "@/constants/utils/date";

interface PricingCardProps {
  title: string;
  price: number;
  features: string[];
  isMostPopular?: boolean;
  onBuy: () => void;
  isSelected?: any;
  disabled?: boolean;
  isUpgrade?:any;
}

export const PricingCard = ({
  title,
  price,
  features,
  isMostPopular = false,
  isSelected=false,
isUpgrade,
  onBuy,
}: PricingCardProps) => {
  //@ts-ignore
     const isMigrated = getAccountInfo()?.is_imported == true;
  //@ts-ignore
     const isCampaign = getAccountInfo()?.campaign != null;

    // Determine if the plan should be disabled based on migration status
    // Disable the first two plans (Protostar and Super Star) when is_migrated is true
    const disabled = (isMigrated||isCampaign) &&
      (title === "Protostar Creator Plan" || title === "Supernova Star Plan") && !isUpgrade;
  return (
    <div
      className={`${disabled ? 'bg-gray-200 opacity-70' : 'bg-[#f9fafb]'} shadow-cardShadow rounded-lg p-6 text-center w-80 flex flex-col max-h-[650px] ${
        isMostPopular && !disabled
          ? "max-w-[28rem] w-full min-h-[550px] border-2 border-primary-default relative"
          : disabled && isMostPopular
          ? "max-w-[28rem] w-full min-h-[550px] border-2 border-gray-400 relative"
          : ""
      }`}
    >
      {isMostPopular && !disabled && (
        <Badge className="absolute top-[-13px] left-1/2 transform -translate-x-1/2 rounded-xl tracking-wider bg-primary-default hover:bg-primary-default font-medium text-white text-xs p-2 py-1">
          MOST POPULAR
        </Badge>
      )}
      {isMostPopular && disabled && (
        <Badge className="absolute top-[-13px] left-1/2 transform -translate-x-1/2 rounded-xl tracking-wider bg-gray-500 hover:bg-gray-500 font-medium text-white text-xs p-2 py-1">
          UNAVAILABLE
        </Badge>
      )}
      {isMostPopular && isSelected && !disabled && (
        <Badge className="absolute top-[-13px] left-1/2 transform -translate-x-1/2 rounded-xl tracking-wider bg-primary-default hover:bg-primary-default font-medium text-white text-xs p-2 py-1">
          SELECTED PLAN
        </Badge>
      )}
      {isMostPopular ? (
        <h3 className={`text-[27px] font-semibold mt-2 mb-1 ${disabled ? 'text-gray-500' : ''}`}>{title}</h3>
      ) : (
        <h3 className={`text-xl mt-2 font-semibold ${disabled ? 'text-gray-500' : ''}`}>{title}</h3>
      )}
      <div
        className={`flex justify-center items-center mt-3 ${
          isMostPopular ? "pb-7" : "pb-6"
        }`}
      >
        {disabled ? (
          <>
            <p
              className={`text-2xl font-medium text-gray-500 flex justify-center items-center`}
            >
              $ <span className="text-4xl font-extrabold ml-2">{price}</span>
            </p>
            <p className="text-gray-500 text-lg font-medium ml-3">/Month</p>
          </>
        ) :
        //@ts-ignore
        (isMigrated||isCampaign) && title === "Super Star Plan" ? (
          <div className="flex flex-col items-center">
            <div className="flex items-center">
              <p className="text-2xl font-medium text-gray-400 flex justify-center items-center">
                $ <span className="text-4xl font-extrabold ml-2">{price}</span>
              </p>
              <p className="text-gray-400 text-lg font-medium ml-1">/Month</p>
            </div>
            <div className="mt-1 mb-2">
              <div className="text-blue-600 text-[13px] font-semibold text-center">
                💳 Card Required
              </div>
            </div>
            <div className="flex flex-col items-center gap-3 mt-2">
              <Badge className="bg-green-600 hover:bg-green-700">{isCampaign ? "Special offer - 1 Month free" :"Special offer - 2 Months free"}</Badge>
              <div className="p-2 bg-green-50 border border-green-200 rounded-lg">
                <div className="text-green-700 text-[12px] font-medium leading-relaxed">
                  📅 You will be charged $50 per month starting on {isCampaign ? getFutureDateFormatted(1) : getFutureDateFormatted(2)}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <>
            <p
              className={`text-2xl font-medium text-gray-900 flex justify-center items-center`}
            >
              $ <span className="text-4xl font-extrabold ml-2">{price}</span>
            </p>
            <p className="text-[#6B7280] text-lg font-medium ml-3">/Month</p>
          </>
        )}
      </div>
      <ul className="space-y-3 text-left mb-4">
        {features.map((feature, index) => (
          <li
            key={index}
            className={`flex gap-2 ${disabled ? 'text-gray-500' : 'text-gray-700'} ${isMostPopular ? "text-sm" : "text-xs"}`}
          >
            <span className={disabled ? "text-gray-500" : "text-[#10B981]"}>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="lucide lucide-check"
              >
                <path d="M20 6 9 17l-5-5" />
              </svg>
            </span>
            {feature}
          </li>
        ))}
      </ul>
     {onBuy && !disabled && <Button
        className={`w-full mt-auto ${
          isMostPopular
            ? "bg-primary-default text-white "
            : "bg-white text-primary-default hover:bg-primary-default hover:text-white "
        }`}
        onClick={onBuy}
      >
        Buy Now
      </Button>}
      {disabled && <Button
        className="w-full mt-auto bg-gray-400 text-white cursor-not-allowed"
        disabled
      >
        Unavailable
      </Button>}
    </div>
  );
};
