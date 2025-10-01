// @ts-nocheck
/* eslint-disable */
import { useState, useEffect, useCallback } from "react";
import { Plan, PricingStep } from "@/components/wizard/PricingStep";
import { ProfileStep } from "@/components/wizard/ProfileStep";
import { TermsStep } from "@/components/wizard/TermsStep";
import { WizardStep } from "@/components/wizard/WizardStep";
import { withPrivate } from "@/utils/routeProtect";
import useUserData from "@/customHooks/useUserData";
import Loader from "@/components/common/Loader";
import Pricing from "../pricing/pricing";
import { toast } from "react-toastify";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { useRouter } from "next/router";
import { useAuth } from "@/context/auth-context";
import Api from "@/services/ApiServices";

const Index = ({ handleOpenModal, handleCloseModal }: any) => {
  const [currentStep, setCurrentStep] = useState(1);

  const [loadingFetch, setLoadingFetch] = useState(false);

  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const { user, loading: authLoading } = useAuth();
  const [clientSecret, setClientSecret] = useState("");
  const router = useRouter();
  const { upgrade } = router.query;
  const accountType =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
  const [mounted, setMounted] = useState(false);
  const {
    userData,
    updateUserData,
    handleInputChange,
    handleSocialLinksChange,
    handleTermsAccepted,
    loading: UserLoading,
  } = useUserData();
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
              `Live streaming: ${
                plan.name === "Protostar Creator Plan"
                  ? "Not included"
                  : plan.name === "Super Star Plan"
                  ? "Seamless live experience on our platform"
                  : "Seamless live experience on our platform"
              }`,
              `Members Limit: ${
                plan.name === "Protostar Creator Plan"
                  ? "50"
                  : plan.name === "Super Star Plan"
                  ? "200"
                  : "Unlimited"
              } members allowed per channel`,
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
            highlighted: plan.name === "Super Star Plan" ? true : false,
          }));
          setPlans(filteredPlans?.sort((a:any, b:any) => a.id - b.id).slice(0, 3))
        } else {
          setError("Failed to fetch plans. Please try again later.");
        }
      } catch (err: any) {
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
    planId: number,
    isEnterPrisePlan
  ) => {
    try {
      setLoading(true);
      if (accountType) {
        // Create the payload with the same structure for both upgrade and enterprise plan
        const upgradePayload = {
          userId: userData.id,
          package_id: planId,
          subscriptionId: userData.package?.package_id || null, // replace with actual subscriptionId
        };

        if (upgrade) {
          // For regular upgrades, use the upgradeSubscription API

          const response = await Api.upgradeSubscription(upgradePayload);

          try {
            const result = await response.data.json();

            if (result.data.message === "requires_authentication") {
              toast.info(
                "Additional authentication required. Please complete the verification..."
              );

              const stripe = await stripePromise;
              //@ts-ignore
              const { error, paymentIntent } = await stripe.confirmCardPayment(
                result.clientSecret
              );

              if (error) {
                toast.error(`Authentication failed: ${error.message}`);
              } else if (paymentIntent.status === "succeeded") {
                toast.success("Subscription upgraded successfully!");
                setTimeout(() => router.push("/video-creator-dashboard"), 2000);
              } else {
                toast.info(`Payment status: ${paymentIntent.status}`);
              }
            } else if (response.status) {
              toast.success("Plan upgraded successfully.");
              setTimeout(() => router.push("/video-creator-dashboard"), 2000);
            } else {
              toast.error(result.message || "Failed to upgrade subscription");
            }
          } catch (jsonError) {
            // Handle case where response.data is not JSON
            if (response.status) {
              toast.success("Plan upgraded successfully.");
              setTimeout(() => router.push("/video-creator-dashboard"), 2000);
            } else {
              toast.error("Failed to upgrade subscription");
            }
          }
        } else if (isEnterPrisePlan) {
          const payload={
            package_id:planId
          }
          // For enterprise plans, use the subscription API with the same payload

          const response = await Api.subscription(payload);


          if (response.status && response.data.clientSecret) {
            setClientSecret(response.data.clientSecret);
            localStorage.setItem("clientKey", response.data.clientSecret);
            router.push(`/payments/enterprise/${stripePriceId}/${price}`);
          } else {
            console.error("Subscription API error:", response);
            toast.error(response.data?.message || "Failed to process enterprise plan subscription.");
          }
        } else {
          // For regular subscriptions, we'll let the PaymentForm handle the coupon validation
          // and subscription creation. We just need to navigate to the payment page.
          router.push(`/payments/${stripePriceId}/${price}`);
        }
      } else {
        localStorage.clear();
        localStorage.setItem("account_type", ACCOUNT_TYPE.CREATOR);

        const redirectPath = `/auth/signup`;

        router.push(redirectPath);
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

  const handleNext = () => {
    setCurrentStep((prev) => Math.min(prev + 1, 3));
  };

  const handleBack = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const handleStepClick = (step: any) => {
    if (step > 1 && !userData.terms_accepted) {
      return;
    }
    setCurrentStep((prev) => step);
  };

  const determineInitialStep = useCallback(() => {
    if (!userData.terms_accepted) {
      return 1; // Terms & Conditions step
    } else if (
      !userData?.profile_completion ||
      userData?.profile_completion <= 40
    ) {
      return 2;
    } else {
      return 3;
    }
  }, [userData]);

  useEffect(() => {
    if(userData?.profile_completion >=80){
      router.push("/video-creator-dashboard")
    }
    const initialStep = determineInitialStep();
    setCurrentStep(initialStep);
    
  }, [userData, determineInitialStep]);
  if (UserLoading) {
    return (
      <div>
        <Loader />
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center bg-transparent">
      <div className="min-h-full h-full w-full">
        <div className="text-white py-0 w-full h-[110px] flex justify-center items-start bg-no-repeat bg-center bg-cover">
          <div className="w-full max-w-[1550px] relative flex items-center justify-between mt-4">
            <div className="absolute top-[29%] left-[16.5%] right-[16.5%] h-[2px] bg-gray-300 transform"></div>
            <div
              className="absolute top-[29%] left-[16.5%] h-1 bg-[#03FE83] transform transition-all duration-300"
              style={{
                width: `${(currentStep - 1) * 33}%`,
              }}
            ></div>
            {[1, 2, 3].map((step) => (
              <WizardStep
                key={step}
                step={step}
                currentStep={currentStep}
                onClick={() => handleStepClick(step)}
                title={
                  step === 1
                    ? "Terms & Conditions"
                    : step === 2
                    ? "Complete Profile"
                    : "Pricing Plans"
                }
                className="relative z-10"
              />
            ))}
          </div>
        </div>
        <div className="container max-w-full mx-auto min-h-fit max-h-full rounded-xl shadow-lg py-0">
          <div className="w-full bg-white rounded-xl shadow-lg min-h-fit h-full">
            <div>
              {currentStep === 1 && <TermsStep onNext={handleNext} />}
              {currentStep === 2 && (
                <ProfileStep
                  onNext={handleNext}
                  onBack={handleBack}
                  updateProfile={false}
                  planDetails={false}
                  handleOpenModal={handleOpenModal}
                  handleCloseModal={handleCloseModal}
                />
              )}
              {currentStep === 3 && (
                <Pricing
                  plans={
                    upgrade
                      ? plans.filter(
                          (item) => item.id > userData?.package?.package_id
                        )
                      : plans
                  }
                  handleBuy={handleBuy}
                  handleBack={handleBack}
                  setLoadingFetch={setLoadingFetch}
                  loadingFetch={loadingFetch}
                />
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default withPrivate(Index);
