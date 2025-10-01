// @ts-nocheck
/* eslint-disable */
import { useEffect, useState } from "react";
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { PricingCard } from "../common/PricingCards";

const UpgradePaymentForm = ({ id, slug, isChannel }: any) => {
  const stripe = useStripe();
  const elements = useElements();
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("US");
  const [promoCode, setPromoCode] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) {
      toast.error("Stripe has not been properly initialized.");
      return;
    }
    setIsProcessing(true);

    // Create a payment method using the CardElement
    const { paymentMethod, error: paymentMethodError } =
      await stripe.createPaymentMethod({
        type: "card",
        card: elements.getElement(CardElement)!,
        billing_details: { email },
      });

    if (paymentMethodError) {
      toast.error(paymentMethodError?.message || "An error occurred.");
      setIsProcessing(false);
      return;
    }

    const cardElement = elements.getElement(CardElement);
    // Confirm the payment with the Payment Intent
    const clientSecret = localStorage?.getItem("clientKey") || "";
    const result = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: cardElement,
      },
    });

    if (result.error) {
      toast.error(
        result.error.message ||
          "An error occurred while processing the payment."
      );
    } else if (result?.paymentIntent?.status === "succeeded") {
        localStorage?.removeItem("clientKey");
              toast.success("Plan Upgraded successful.");
          router.push('/payments/success')
      // }
    }
  };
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
          setPlans(filteredPlans?.sort((a: any, b: any) => a.id - b.id).slice(0, 3));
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

  return (
    <div className=" !min-w-screen absolute top-0 left-0 w-screen z-[1000] flex items-center justify-center bg-gray-50 p-4 overflow-y-auto ">
      <div className="w-full min-h-fit max-w-screen flex justify-center items-center sm:gap-24 bg-white p-8 rounded-xl md:shadow-none lg:shadow-none   shadow-lg">
        <Card className="w-full min-h-fit  max-w-[72rem] shadow-lg ">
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
                          isUpgrade={router.pathname?.includes("/upgrade")}
                        />
                      </div>
                    ))}
                </div>
              </div>
            )}
            <div className="w-1/2">
              <CardHeader className="space-y-2 text-center">
                <CardTitle className="text-2xl font-bold">
                  Payment Details
                </CardTitle>
                <CardDescription className="text-gray-500">
                  Enter your payment information securely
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
                      <span className="font-bold text-lg">{id}</span>
                      <span className="text-sm text-muted-foreground">
                        /month
                      </span>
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

                    <div className="space-y-2">
                      <label
                        htmlFor="card-element"
                        className="flex items-center gap-2 text-sm font-medium text-gray-700"
                      >
                        <CreditCard className="h-4 w-4 text-primary" />
                        Card Details
                      </label>
                      <div className="border rounded-md p-4 bg-white shadow-sm transition-all duration-200 hover:shadow-md focus-within:shadow-md focus-within:border-primary/50">
                        <CardElement
                          options={{
                            style: {
                              base: {
                                fontSize: "16px",
                                color: "#424770",
                                "::placeholder": {
                                  color: "#aab7c4",
                                },
                                fontFamily:
                                  "system-ui, -apple-system, sans-serif",
                              },
                              invalid: {
                                color: "#9e2146",
                              },
                            },
                            hidePostalCode: true,
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-[40px]"
                    disabled={!stripe || isProcessing}
                  >
                    {isProcessing ? "Processing..." : `Pay $${id}`}
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.back();
                    }}
                    variant="outline"
                    className="w-full h-[40px]"
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button>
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

export default UpgradePaymentForm;
// import React from 'react';

// const CheckoutForm = () => {
//   return (
//     <div>

//     </div>
//   );
// }

// export default CheckoutForm;
