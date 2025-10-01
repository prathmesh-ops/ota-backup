"use client";
import PricingCard from "@/components/cards-layout/PricingCard";
import { EnterpriseSuccessDialog } from "@/components/common/EmailConfirmation";
import EnterpriseModal from "@/components/common/EnterPriseModal";
import Loader from "@/components/common/Loader";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { useAuth } from "@/context/auth-context";
import Api from "@/services/ApiServices";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter } from "next/router";
import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

const pricingPlans: any = [
  {
    title: "Enterprise",
    price: "Custom",
    features: [
      "Customizable Features",
      "Flexible Pricing",
      "Dedicated Support",
    ],
    isEnterprise: true,
  },
];
interface IPricing {
  plans?: any;
  enterPrisePlan?: any;
  handleBuy?: any;
  isLanding?: any;
  handleBack?: any;
  setLoadingFetch?: any;
  loadingFetch?: any;
  isUpgrade?:any;
}
function transformPlanToPayload(plan: any) {
  const features = plan.features;
  // Check if user is migrated
  const userInfo = typeof window !== "undefined" && localStorage.getItem("userInfo")
    ? JSON.parse(localStorage.getItem("userInfo") || "")
    : "";
  

  return {
    title: plan.name,
    price: plan.price,
    id: plan.id,
    features: [
      `Revenue Share: ${plan.revenue_share_percentage}%`,
      `Tier Level: ${plan.tier_level}`,
      `Video Quality: 1080p (e.g., 1080p, 4K)`,
      `Content Storage: ${
        features?.storage_limit_minutes?.value || 0
      } min available for video uploads`,
      `Live Streaming: ${
        features?.live_streaming?.value ?"Seamless live experience on our platform" :"Not Included"
      }`,
      `Channel Limit: ${
        features?.channel_limit?.value || 0
      } channels with your videos`,
      `Members Limit: ${
        features?.member_limit?.value || 0
      } members allowed per channel`,
      `Highlight Video: ${
        features?.promote_video?.enabled &&
        parseInt(features?.promote_video_limit?.value) > 0
          ? `Available to highlight ${features?.promote_video_limit.value} video(s) on the home page for one month`
          : "Not Applicable"
      }`,
      `Profile public link: ${
        features?.public_profile?.enabled
          ? "Showcase a public profile page."
          : "Not Available"
      }`,
      `DRM Protection: ${
        features?.drm_protection?.enabled
          ? "Enjoy DRM protection for your content."
          : "Not Available"
      }`,
    ],
    isMostPopular: true,
    stripePriceId: plan.stripe_price_id,
    highlighted: true, // or use some other flag like `is_highlighted` if presen/ Add the disabled property
  };
}
const Pricing = ({
  plans,
  enterPrisePlan = true,
  handleBuy,
  isLanding = false,
  handleBack,
  setLoadingFetch,
  loadingFetch,
  isUpgrade
}: IPricing) => {
  
  const [mounted, setMounted] = useState(false);
  const [openModal, setopenModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const { user, loading: authLoading } = useAuth();
  const [enterprisePlanDetails, setEnterprisePlanDetails] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const router = useRouter();
  const { upgrade } = router.query;
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const accountType =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
    
  const getEnterPrisePlan = async () => {
    try {
      const response = await Api.getEnterprisePlan(userData.email);
      if (response.status) {
        // const transformedData = {
        //   ...response.data,
        //   features:[ Object.entries(response.data.features).map(([key, feature]:any) => ({
        //     key,
        //     value: feature.value,
        //     enabled: feature.enabled
        //   }))]
        // };
        setEnterprisePlanDetails(response.data);
        setLoadingFetch && setLoadingFetch(false);
      } else {
        setEnterprisePlanDetails("");
        setLoadingFetch && setLoadingFetch(false);
      }
    } catch {
      setEnterprisePlanDetails("");
      setLoadingFetch && setLoadingFetch(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    if (enterPrisePlan && accountType === ACCOUNT_TYPE.CREATOR&&userData) {
      setLoadingFetch && setLoadingFetch(true);
      getEnterPrisePlan();
    }else if(accountType === ACCOUNT_TYPE.CREATOR&&!userData){
      localStorage.removeItem("account_type")
    }
  }, []);
  useEffect(() => {}, [enterprisePlanDetails]);
  if (!mounted) return null;
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-gray-50 to-gray-100 py-20 px-4 sm:px-6">
      <div className="max-w-7xl w-full mx-auto relative">
        {(!isLanding||upgrade) && (
          <div className="absolute -top-6 flex w-full flex-row justify-between">
            {" "}
            <div>
              <Button
                onClick={() => (handleBack ? handleBack() : router.back())}
                variant="outline"
                className=""
              >
                <ChevronLeft />
                Back
              </Button>
            </div>
            <div>
              <Button
                onClick={() => router.push("/video-creator-dashboard")}
                variant="outline"
              >
                Skip <ChevronRight />
              </Button>
            </div>
          </div>
        )}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl mb-4 animate-fade-in">
            Choose a plan
          </h1>
          <p
            className="max-w-2xl mx-auto text-lg text-gray-600 animate-fade-in"
            style={{ animationDelay: "150ms" }}
          >
            Select the perfect plan for your needs. Upgrade or downgrade
            anytime.
          </p>
        </div>
        {loadingFetch ? (
          <Loader />
        ) : enterprisePlanDetails ? (
          <div className=" flex justify-center">
            <div className="w-[450px]">
              <PricingCard
                index={0}
                plan={transformPlanToPayload(enterprisePlanDetails)}
                handleBuy={handleBuy}
                isEnterPrisePlan={true}
              />
            </div>
          </div>
        ) : (
          <div>
            <div
              className={`grid ${
                upgrade
                  ? plans.length == 2
                    ? "grid-cols-2 mx-auto"
                    : "grid-cols-1 mx-auto w-fit"
                  : "grid-cols-1 md:grid-cols-3"
              }  gap-8 mb-10`}
            >
              {plans.map((plan: any, index: any) => (
                <PricingCard
                  key={index}
                  plan={plan}
                  index={index}
                  handleBuy={handleBuy}
                  isUpgrade={upgrade}
                />
              ))}
            </div>
            <div className="opacity-0 animate-scale-in">
              {enterPrisePlan && !upgrade && (
                <PricingCard
                  plan={pricingPlans[0]}
                  index={3}
                  className="mt-20 mb-10"
                  setopenModal={setopenModal}
                />
              )}
            </div>
          </div>
        )}
      </div>
      <EnterpriseModal
        open={openModal}
        setOpen={setopenModal}
        setIsDialogOpen={setIsDialogOpen}
      />
      <EnterpriseSuccessDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
      />
    </div>
  );
};

export default Pricing;
