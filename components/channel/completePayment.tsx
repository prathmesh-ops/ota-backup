//@ts-nocheck
/* eslint-disable */
import { useEffect, useState, useRef, useCallback } from "react";
import {
  CardElement,
  useStripe,
  useElements,
  Elements,
} from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "react-toastify";
import { useRouter } from "next/router";
import Image from "next/image";
import Api from "@/services/ApiServices";
import { CreditCard, DollarSign, Mail, Package } from "lucide-react";

import { getAccountInfo } from "@/constants/utils/apiUtils";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { PricingCard } from "@/components/common/PricingCards";

// Define the Plan type
interface Plan {
  title: string;
  price: number;
  id: number;
  features: string[];
  isMostPopular: boolean;
  stripePriceId: string;
}

const CompletePayment = ({ id, slug, isChannel }: any) => {
  const stripe = useStripe();
  const elements = useElements();
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("US");
  const [promoCode, setPromoCode] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [couponValidationStatus, setCouponValidationStatus] = useState<
    "idle" | "validating" | "valid" | "invalid"
  >("idle");
  const [couponDiscount, setCouponDiscount] = useState<number | null>(null);
  const [discountedPrice, setDiscountedPrice] = useState<number | null>(null);
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // Always show coupon code field to support auto-application
  const showCouponCode = true;
  // Ref to track if we've already validated the coupon to prevent multiple API calls
  const couponValidatedRef = useRef(false);
  // Regular submission handler
  const accountInfo = getAccountInfo();

  const clientSecret =
    typeof window !== "undefined" && localStorage.getItem("clientUpdate")
      ? JSON.parse(localStorage?.getItem("clientUpdate") || "")
      : null;
  useEffect(() => {
    if (elements) {
      const paymentElement = elements.create("payment");
      paymentElement.mount("#payment-element");
    }
  }, [elements]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
  event.preventDefault();
  if (!stripe || !elements) return;

  setIsProcessing(true);
  setLoading(true);

  let onboardingUrl: string | null = null;

  try {
    const getData = await Api.setUpStripeAccount();

    if (getData.status && getData?.data?.onboardingUrl) {
      onboardingUrl = getData.data.onboardingUrl;
    } else {
      const getDataInfo = await Api.setUpStripeAccountRefresh();
      onboardingUrl = getDataInfo?.data?.onboardingUrl || null;
    }

    if (!onboardingUrl) {
      toast.error("Could not get onboarding URL.");
      setLoading(false);
      setIsProcessing(false);
      return;
    }

    const result = await stripe.confirmSetup({
      elements,
      confirmParams: { return_url: onboardingUrl },
    });

    if (result.error) {
      toast.error(result.error.message || "An error occurred during setup.");
      setLoading(false);
      setIsProcessing(false);
      router.push("/update-profile");
    } else {
      localStorage.removeItem("clientKey");
      window.location.href = onboardingUrl;
    }
  } catch (err: any) {
    toast.error("An unexpected error occurred.");
    console.error(err);
    setLoading(false);
    setIsProcessing(false);
  }
};

  // Debounce function to prevent multiple rapid calls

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
              }min available for video uploads`,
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
          }));
          setPlans(
            filteredPlans?.sort((a: any, b: any) => a.id - b.id).slice(0, 3)
          );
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
  }, []);

  if (!stripe || !elements) {
    return <div>Initializing Stripe...</div>; // wait until Stripe is ready
  }
  return (
    <div className=" !min-w-screen absolute top-0 left-0 w-screen z-[1000] flex items-center justify-center bg-gray-50 p-4 overflow-y-auto ">
      <div className="w-full min-h-fit max-w-screen flex justify-center items-center sm:gap-24 bg-white p-8 rounded-xl md:shadow-none lg:shadow-none   shadow-lg">
        <Card className="w-full min-h-fit  max-w-[72rem] shadow-lg ">
          <div className="py-2 flex flex-row justify-start items-center border-b border-red-600 pl-4">
            <Image
              alt="OnTrack Agent Logo"
              src="/images/ontrack_logo.png"
              width={400}
              height={42}
              className="object-contain max-w-[170px] h-auto"
            />
          </div>
          <div className=" flex flex-row justify-around gap-4">
            {plans.filter((info) => info.title === slug)?.length > 0 && (
              <div className="w-1/2 px-2">
                <div className="w-full h-full flex flex-row justify-center items-center">
                  {plans
                    .filter((info) => info.title === slug)
                    .map((plan, index) => (
                      <div className="w-full flex justify-center">
                        <PricingCard
                          key={index}
                          title={plan.title}
                          price={plan.price}
                          features={plan.features}
                          isMostPopular={true}
                          isSelected={true}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}
            <div className="w-1/2">
              <CardHeader className="space-y-2 text-center">
                <CardTitle className="text-2xl font-bold">
                  Complete Registration
                </CardTitle>
                <CardDescription className="text-gray-500">
                  Enter your information securely
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* <Separator className="my-6" /> */}
                <div className="mb-6 px-4 py-2 mt-4  bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      <span className="font-medium">{slug}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-5 w-5 text-primary" />
                      {(() => {
                        const accountInfo = getAccountInfo();
                        // @ts-ignore - We know the structure of the user info object
                        const isImported =
                          accountInfo && typeof accountInfo === "object"
                            ? accountInfo.is_imported
                            : false;
                        // @ts-ignore - We know the structure of the user info object
                        const isCampaign =
                          accountInfo && typeof accountInfo === "object"
                            ? accountInfo.campaign
                            : false;

                        return (isImported || isCampaign) &&
                          slug === "Super Star Plan" ? (
                          <>
                            <span className="font-bold text-lg line-through text-gray-400 mr-2">
                              {id}
                            </span>
                            <span className="font-bold text-lg text-green-600">
                              {isImported ? "0" : "0"}
                            </span>
                            <span className="text-sm text-green-600">
                              /month
                            </span>
                            <span className="ml-2 text-xs bg-green-600 text-white px-2 py-0.5 rounded-full">
                              {isCampaign
                                ? "First Month Free"
                                : "Special Offer"}
                            </span>
                          </>
                        ) : (
                          <>
                            <span className="font-bold text-lg">{id}</span>
                            <span className="text-sm text-muted-foreground">
                              /month
                            </span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>
                <form onSubmit={handleSubmit} className="space-y-6 my-auto">
                  <div className="space-y-6">
                    <div className="relative">
                      <div className="absolute inset-0 flex items-center">
                        <span className="w-full border-t" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="bg-white px-2 text-muted-foreground">
                          pay with card
                        </span>
                      </div>
                    </div>

                    {/* <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="flex items-center gap-2 text-sm font-medium text-gray-700"
                  >
                    <Mail className="h-4 w-4 text-primary" />
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full transition-shadow focus:shadow-sm"
                  />
                </div> */}

                            <div id="payment-element" className="mb-4"></div>


                    {/* Coupon Code Input */}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-[40px]"
                    disabled={!stripe || isProcessing||loading}
                  >
                    {(() => {
                      if (isProcessing||loading) {
                        return "Processing...";
                      }

                      const accountInfo = getAccountInfo();
                      // @ts-ignore - We know the structure of the user info object
                      const isImported =
                        accountInfo && typeof accountInfo === "object"
                          ? accountInfo.is_imported
                          : false;
                      // @ts-ignore - We know the structure of the user info object
                      const isCampaign =
                        accountInfo && typeof accountInfo === "object"
                          ? accountInfo.campaign
                          : false;

                      if (isImported && slug === "Super Star Plan") {
                        return "Complete Registration (Free)";
                      } else if (isCampaign && slug === "Super Star Plan") {
                        return "Complete Registration (First Month Free)";
                      } else if (
                        discountedPrice !== null &&
                        couponValidationStatus === "valid"
                      ) {
                        return `Pay $${discountedPrice.toFixed(
                          2
                        )} (${couponDiscount}% off)`;
                      } else {
                        return `Pay $${id}`;
                      }
                    })()}
                  </Button>
                  {/* <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.back();
                    }}
                    variant="outline"
                    className="w-full h-[40px]"
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button> */}
                </form>
                <div className="mt-4 w-full">
                  <Image
                    alt="OnTrack Agent Logo"
                    src="/images/common-img/stripeSecure.png"
                    width={520}
                    height={42}
                    className="object-contain h-auto"
                  />
                </div>
              </CardContent>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default CompletePayment;
