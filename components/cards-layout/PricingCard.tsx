import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import PlanHighlight from "../common/planHighLight";
import FeatureItem from "../common/FeatureItem";
import { useRouter } from "next/router";
import { ACCOUNT_TYPE, getAccountInfo } from "@/constants/utils/apiUtils";
import { Badge } from "@/components/ui/badge";
import { getFutureDateFormatted } from "@/constants/utils/date";

export interface PricingPlan {
  title: string;
  price: string;
  features: string[];
  highlighted?: boolean;
  isEnterprise?: boolean;
}

interface PricingCardProps {
  plan: any;
  className?: string;
  index: number;
  setopenModal?: any;
  handleBuy?: any;
  isEnterPrisePlan?: any;
  isUpgrade?: any;
}

const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  className,
  index,
  setopenModal,
  handleBuy,
  isEnterPrisePlan = false,
  isUpgrade = false,
}) => {
  const { title, price, features, highlighted, isEnterprise } = plan;
  const router = useRouter();
  const animationDelay = `${index * 150}ms`;
  const handleClick = () => {
    localStorage.clear();
    localStorage.setItem("account_type", ACCOUNT_TYPE.CREATOR);

    const redirectPath = `/auth/signup`;

    router.push(redirectPath);
  };
  //@ts-ignore
  const isMigrated = getAccountInfo()?.is_imported == true;
  //@ts-ignore
  const isCampaign = getAccountInfo()?.campaign;
  // Determine if the plan should be disabled based on migration status
  // Disable the first two plans (Protostar and Super Star) when is_migrated is true
  const disabled =
    (isMigrated || isCampaign) &&
    (plan.title === "Protostar Creator Plan" ||
      plan.title === "Supernova Star Plan") &&
    !isUpgrade;
  console.log(
    (getAccountInfo() as any)?.campaign,
    "(getAccountInfo() as any)?.compaign"
  );
  return (
    <div
      className={cn(
        "relative flex flex-col p-8 rounded-2xl transition-all duration-300",
        disabled
          ? "bg-gray-200 opacity-70 border border-gray-400"
          : highlighted
          ? "highlighted-card text-white card-hover-effect"
          : "bg-white border border-[#D1D1D1] card-hover-effect",
        isEnterprise && (!isMigrated && !isCampaign)
          ? "w-full items-center justify-between md:flex-row flex-col py-6 px-8"
          : isEnterprise && (isMigrated || isCampaign)
          ? "w-full items-center !bg-gray-200 !opacity-70 justify-between md:flex-row flex-col py-6 px-8"
          : "h-full",
        className
      )}
      //   style={{
      //     animationDelay,
      //     opacity: 0,
      //     animation: `scale-in 0.5s ease-out ${animationDelay} forwards`
      //   }}
    >
      {highlighted && !isEnterPrisePlan && !disabled && <PlanHighlight />}
      {disabled && (
        <div
          className={cn(
            "absolute -top-3 left-1/3 bg-gray-500 text-white border px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase shadow-2xl",

            className
          )}
        >
          Unavailable
        </div>
      )}
      {isEnterPrisePlan && (
        <div
          className={cn(
            "absolute -top-3 left-1/3 bg-white text-black border px-3 py-1 rounded-full text-xs font-semibold tracking-wide uppercase animate-pulse-fast shadow-2xl",
            //   isEnterprise &&(isMigrated || isCampaign)
            // && "w-full items-center !bg-gray-200 !opacity-70 justify-between md:flex-row flex-col py-6 px-8",
            className
          )}
        >
          Enterprise Plan
        </div>
      )}
      <div
        className={cn(
          isEnterprise ? "flex flex-row items-center space-x-4" : ""
        )}
      >
        <div className={cn(isEnterprise ? "flex flex-row" : "mb-6")}>
          <h3
            className={cn(
              "font-bold tracking-tight ",
              isEnterprise ? "text-[32px]" : "text-[32px] mb-1",
              disabled
                ? "text-gray-500"
                : highlighted
                ? "text-white"
                : "text-[#231D4F]"
            )}
          >
            {title}
          </h3>

          {!isEnterprise && (
            <>
              {disabled ? (
                <div className="flex items-baseline mt-4 mb-6">
                  <span className="text-[40px] font-bold text-gray-500">
                    ${price}
                  </span>
                  <span className="ml-1 text-[14px] font-normal text-gray-500">
                    Per Month
                  </span>
                </div>
              ) : ((getAccountInfo() as any)?.is_imported ||
                  ((getAccountInfo() as any)?.campaign !== null &&
                    (getAccountInfo() as any)?.campaign)) &&
                title === "Super Star Plan" ? (
                <div className="flex flex-col mt-4 mb-6">
                  <div className="flex flex-row gap-4">
                    {/* <div className="flex items-baseline mt-2">
                      <span className="text-[40px] font-bold text-white">
                        $0
                      </span>
                      <span className="ml-1 text-[14px] font-normal text-white">
                        Per Month
                      </span>
                    </div> */}
                    <div className="flex items-baseline">
                      <span className="text-[40px] font-bold text-gray-400 ">
                        ${price}
                      </span>
                      <span
                        className={cn(
                          "ml-1 text-[14px] font-normal text-gray-400 "
                        )}
                      >
                        Per Month
                      </span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <Badge className="bg-green-300 text-red-800 text-[14px] hover:bg-green-700">
                      {isCampaign
                        ? " Special offer - 1 Month free"
                        : " Special offer - 2 Months free"}
                    </Badge>
                  </div>
                </div>
              ) : (
                <div className="flex items-baseline mt-4 mb-6">
                  <span className="text-[40px] font-bold">${price}</span>
                  <span
                    className={cn(
                      "ml-1 text-[14px] font-normal",
                      highlighted ? "text-white" : "text-[#858BA0]"
                    )}
                  >
                    Per Month
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {!isEnterprise && (
        <div className="flex-grow">
          <div className="space-y-1 staggered-animation">
            {features.map((feature: any, i: any) => (
              <FeatureItem
                key={i}
                text={feature}
                highlighted={highlighted}
                disabled={disabled}
              />
            ))}
          </div>
        </div>
      )}
      {(isMigrated || isCampaign) && plan?.title === "Super Star Plan" && (
        <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded-lg">
          <div className="text-green-700 text-[12px] font-medium leading-relaxed">
            📅 You will be charged $50 per month starting on{" "}
            {isCampaign ? getFutureDateFormatted(1) : getFutureDateFormatted(2)}
          </div>
        </div>
      )}
      {isEnterprise ? (
        <div className="flex items-center w-full justify-end flex-wrap gap-12 flex-row space-x-6">
          <div className="flex flex-wrap gap-4">
            {features.map((feature: any, i: any) => (
              <div key={i} className="flex items-center space-x-1.5">
                <span
                  className={cn(
                    "mt-0.5 flex-shrink-0 rounded-full p-1 bg-[#D71E3A33]",
                    highlighted ? "text-white" : "text-[#D71E3A]"
                  )}
                >
                  <Check className="w-4 h-4 text-[#D71E3A]" />
                </span>
                <span className="text-sm text-gray-700">{feature}</span>
              </div>
            ))}
          </div>
          <Button
            variant="outline"
            onClick={setopenModal}
            disabled={isMigrated || isCampaign}
            className="bg-white h-[45px] max-w-60 rounded-3xl w-full hover:bg-gray-100 text-[#848199] border border-[#D1D5DB]"
          >
            {isMigrated || isCampaign ? "Unavailable" : "Get Started"}
          </Button>
        </div>
      ) : (
        <>
          {disabled ? (
            <Button
              className="mt-6 rounded-3xl bg-gray-400 text-white py-6 cursor-not-allowed"
              disabled
            >
              Unavailable
            </Button>
          ) : (
            <Button
              className={cn(
                "mt-6 rounded-3xl ",
                highlighted
                  ? "bg-[#D71E3A] hover:bg-[#D71E3A] text-white py-6"
                  : "bg-white hover:bg-gray-100 text-[#848199] border border-[#D1D5DB] py-6",
                ((getAccountInfo() as any)?.is_imported ||
                  ((getAccountInfo() as any)?.campaign !== null &&
                    (getAccountInfo() as any)?.campaign)) &&
                  title === "Super Star Plan"
                  ? "bg-green-600 hover:bg-green-700 text-white py-6"
                  : ""
              )}
              onClick={() =>
                handleBuy(plan.title, plan.price, plan.id, isEnterPrisePlan)
              }
            >
              {((getAccountInfo() as any)?.is_imported ||
                ((getAccountInfo() as any)?.campaign !== null &&
                  (getAccountInfo() as any)?.campaign)) &&
              title === "Super Star Plan"
                ? "Get Started (Free)"
                : "Get Started"}
            </Button>
          )}
        </>
      )}
    </div>
  );
};

export default PricingCard;
