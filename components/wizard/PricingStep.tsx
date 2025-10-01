//@ts-nocheck
import { useEffect, useState } from "react";
import { PricingCard } from "../common/PricingCards";
import { useAuth } from "@/context/auth-context";
import Api from "@/services/ApiServices";
import Loader from "../common/Loader";
import ErrorMessage from "../common/ErrorMessage"; // Import the ErrorMessage component
import Link from "next/link";
import { toast } from "react-toastify";

import { useRouter } from "next/router";

export interface Plan {
  title: string;
  price: number;
  features: string[];
  isMostPopular: boolean;
  stripePriceId: string;
  id: any;
}

interface PricingStepProps {
  onBack: () => void;
}

export const PricingStep = ({ onBack }: PricingStepProps) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const { user, loading: authLoading } = useAuth();
  const [clientSecret, setClientSecret] = useState("");
  const router = useRouter();

  useEffect(() => {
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
              `Members Limit: ${
                plan.name === "Protostar Creator Plan"
                  ? "50"
                  : plan.name === "Super Star Plan"
                  ? "200"
                  : "Unlimited"
              } members allowed per channel`,
              `Live streaming: ${
                plan.name === "Protostar Creator Plan"
                  ? "Not included"
                  : plan.name === "Super Star Plan"
                  ? "Seamless live experience on our platform"
                  : "Seamless live experience on our platform"
              }`,
              `Promote Video: ${
                plan.name === "Protostar Creator Plan"
                  ? "Not Applicable"
                  : plan.name === "Super Star Plan"
                  ? "Available to promote 1 video on the home page for one month"
                  : "Available to promote 3 video on the home page for one month"
              }`,
              `Profile public link: Showcase a public profile page.`,
              `DRM Protection: Enjoy DRM protection for your content.`,
            ],
            isMostPopular: plan.tier_level === 2,
            stripePriceId: plan.stripe_price_id,
          }));
          setPlans(filteredPlans.slice(0, 3));
        } else {
          setError("Failed to fetch plans. Please try again later.");
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    getPlans();
  }, [user, authLoading]);

  const handleBuy = async (
    stripePriceId: string,
    price: any,
    planId: number
  ) => {
    const packageInfo: any = {
      package_id: planId,
    };
    try {
      setLoading(true);
      const response = await Api.subscription(packageInfo);
      setClientSecret(response.data.clientSecret);
      localStorage.setItem("clientKey", response.data.clientSecret);
      router.push(`/payments/${stripePriceId}/${price}`);
    } catch (err: any) {
      toast.error("Failed to process subscription");
    } finally {
      setLoading(false);
    }
  };

  if (error) {
    return <ErrorMessage message={error} />; // Use the ErrorMessage component
  }
  const options = {
    clientSecret,
  };

  return (
    <div className="py-12">
      {loading ? (
        <div>
          <Loader />
        </div>
      ) : (
        <>
          {plans.length > 0 ? (
            <div className="flex flex-col md:flex-row justify-center items-center gap-0">
              {plans.map((plan, index) => (
                <PricingCard
                  key={index}
                  title={plan.title}
                  price={plan.price}
                  features={plan.features}
                  isMostPopular={plan.isMostPopular}
                  onBuy={() => handleBuy(plan.title, plan.price, plan.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center">
              <p className="text-lg font-semibold">No plans available.</p>
              <p className="text-gray-600">
                Please check back later or contact support.
              </p>
            </div>
          )}
          <div className="w-full text-center pt-7">
            <Link
              href="/video-creator-dashboard"
              className="text-primary-default font-semibold underline w-full"
            >
              Skip and Pay Later
            </Link>
          </div>
        </>
      )}
    </div>
  );
};
