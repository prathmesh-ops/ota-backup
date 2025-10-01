"use client";
import React, { useEffect, useState } from "react";
import Pricing from "./pricing";
import PricingTable from "@/components/common/PricingTable";
import Footer from "@/components/common/Footer";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { Plan } from "@/components/wizard/PricingStep";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/router";
import Api from "@/services/ApiServices";
import { toast } from "react-toastify";
import Loader from "@/components/common/Loader";
import { loadStripe } from '@stripe/stripe-js';
const STRIPE_SECRET_KEY:any =process.env.NEXT_PUBLIC_PUBLISH_KEY;
// Initialize Stripe with your publishable key
const stripePromise = loadStripe(STRIPE_SECRET_KEY);
const Index = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingFetch, setLoadingFetch] = useState(true);
  const [error, setError] = useState<any>(null);
  const { user, loading: authLoading } = useAuth();
  const [clientSecret, setClientSecret] = useState("");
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setLoadingFetch(true);
    const getPlans = async () => {
      try {
        const result = await Api.fetchPlans();
        if (result.status) {
          const filteredPlans = result?.data.map((plan: any) => ({
            title: plan.name,
            price: plan.price,
            id: plan.id,
            features: [
              `Revenue Share: ${plan.revenue_share_percentage}%`,
              `Tier Level: ${plan.tier_level}`,
              `Video Quality: 1080p (e.g., 1080p, 4K)`,
              `Content Storage: ${
                plan.name === "Protostar Creator Plan"
                  ? "100"
                  : plan.name === "Super Star Plan"
                  ? "300"
                  : "1000"
              } min available for video uploads`,
              `Channel Limit: ${
                plan.name === "Protostar Creator Plan"
                  ? "1"
                  : plan.name === "Super Star Plan"
                  ? "3"
                  : "Unlimited"
              } channels with your videos`,
              `Allowed Members per Channel: ${
                plan.name === "Protostar Creator Plan"
                  ? "Upto 50 Members"
                  : plan.name === "Super Star Plan"
                  ? "Upto 200 Members"
                  : "Upto 500 Members"
              }`,
              `Live streaming: ${
                plan.name === "Protostar Creator Plan"
                  ? "Not included"
                  : plan.name === "Super Star Plan"
                  ? "Seamless live experience on our platform"
                  : "Seamless live experience on our platform"
              }`,
              `Highlight Video: ${
                plan.name === "Protostar Creator Plan"
                  ? "Not included"
                  : plan.name === "Super Star Plan"
                  ? "Available to highlight 1 video on the home page for one month"
                  : "Available to highlight 3 video on the home page for one month"
              }`,
              `Profile public link: Showcase a public profile page.`,
              `DRM Protection: Enjoy DRM protection for your content.`,
            ],
            isMostPopular: plan.tier_level === 2,
            stripePriceId: plan.stripe_price_id,
            highlighted: plan.name === "Super Star Plan" ? true : false,
          }));
          setPlans(
            filteredPlans?.sort((a: any, b: any) => a.id - b.id).slice(0, 3)
          );
          setLoadingFetch(false);
        } else {
          setError("Failed to fetch plans. Please try again later.");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoadingFetch(false);
      }
    };

    getPlans();
  }, [user, authLoading]);
  const handleBuy = async (
    stripePriceId: string,
    price: any,
    planId: number,
    isEnterPrisePlan:boolean
  ) => {
    try {
      setLoading(true);
      if (accountType) {
        if (upgrade) {
          const upgradePayload = {
            userId: userData.id,
            package_id: planId,
            subscriptionId: userData.package.package_id, // replace with actual subscriptionId
          };
          const response = await Api.upgradeSubscription(upgradePayload);

          if (response.status && response.data.clientSecret) {
            setClientSecret(response.data.clientSecret);
            localStorage.setItem("clientKey", response.data.clientSecret);
            router.push(`/payments/upgrade/${stripePriceId}/${price}`);
          } else {
            toast.error(response.data?.message || "Failed to create upgrade subscription.");
          }
        } else if (isEnterPrisePlan) {
          try {
            // For enterprise plans, use the same payload structure as upgrade
            // but call the subscription API instead
            const upgradePayload = {
              userId: userData.id,
              package_id: planId,
              subscriptionId: userData.package?.package_id || null
            };


            const response = await Api.subscription(upgradePayload);


            if (response.status && response.data.clientSecret) {
              setClientSecret(response.data.clientSecret);
              localStorage.setItem("clientKey", response.data.clientSecret);
              // Use the upgrade URL path to maintain consistency with upgrade flow
              router.push(`/payments/upgrade/${stripePriceId}/${price}`);
            } else {
              console.error("Subscription API error:", response);
              toast.error(response.data?.message || "Failed to process enterprise plan subscription.");
            }
          } catch (subscriptionError) {
            console.error("Subscription error details:", subscriptionError);
            toast.error("Failed to process enterprise plan subscription. Please try again.");
          }
        } else {
          // For regular subscriptions, we'll let the PaymentForm handle the coupon validation
          // and subscription creation. We just need to navigate to the payment page.
          router.push(`/payments/${stripePriceId}/${price}`);
        }
      } else {
        localStorage.clear();
        localStorage.setItem("account_type", ACCOUNT_TYPE.CREATOR);
        router.push(`/auth/signup`);
      }
    } catch (err: any) {
      console.error("Subscription error:", err);
      if (err.response && err.response.data && err.response.data.message) {
        toast.error(`Error: ${err.response.data.message}`);
      } else {
        toast.error("Failed to process subscription. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };
  if (!mounted) return null;
  return (
    <>
      <div>
        {loadingFetch ? (
          <Loader />
        ) : (
          <Pricing
            plans={
              upgrade
                ? plans.filter(
                    (item) => item.id > userData?.package?.package_id
                  )
                : plans
            }
            handleBuy={handleBuy}
            isLanding={true}
            isUpgrade={upgrade}
            // setLoadingFetch={setLoadingFetch}
          />
        )}
      </div>
      {/* <div><PricingTable/></div> */}
      {accountType !== ACCOUNT_TYPE.CREATOR && <Footer />}
    </>
  );
};

export default Index;
