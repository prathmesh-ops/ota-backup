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
import {
  CreditCard,
  DollarSign,
  Dot,
  Eye,
  ImageIcon,
  Mail,
  Package,
  PlaySquare,
  Star,
  User,
  Users,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { useGlobal } from "@/context/gloabl-context";
import { Badge } from "../ui/badge";
import Loader from "../common/Loader";
import { extractIdFromSlug } from "@/utils/text_utils";

const ChannelPaymentForm = ({
  id,
  channelName,
  channelPrice,
  isChannel,
  channelId,
  videoId,
  promoted_Id
}: any) => {
  const stripe = useStripe();
  const elements = useElements();
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("US");
  const [promoCode, setPromoCode] = useState("");
  const [saveInfo, setSaveInfo] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const router = useRouter();
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [channelDetail, setChannelDetail] = useState(null);
  const [loading, setLoading] = useState(false);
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
        // billing_details: { email },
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

      toast.success("Payment successful.");
      // window.location.href=getData.data.data.onboardingUrl
      if (videoId) {
        router.push(
          `/payments/success?videoid=${videoId}&channel_id=${channelId}&video_id=${videoId}`
        );
      } else if (promoted_Id) {
        router.push(`/payments/success?promoted_Id=${promoted_Id}`);
      }else if (channelId) {
        router.push(`/payments/success?channel_id=${channelId}`);
      } else {
        router.push(`/payments/success`);
      }
    }

    setIsProcessing(false);
  };
  const channelInfo = async () => {
    try {
      const response = await Api.getChannelDetailsById(extractIdFromSlug(id));
      if (response.status == true) {
        setChannelDetail(response.data);
        setLoading(false);
      }
    } catch (error) {

      setChannelDetail(null);
      setLoading(false);
    }
  };
  useEffect(() => {
    setLoading(true);
    channelInfo();
  }, []);
  
  return (
    <div className=" !min-w-screen absolute top-0 left-0 w-screen z-[1000] flex items-center justify-center bg-gray-50 p-4 overflow-y-auto ">
      <div className="w-1/2 min-h-fit max-w-screen flex justify-center items-center sm:gap-24  bg-white p-8 rounded-xl md:shadow-none lg:shadow-none   shadow-lg">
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
          <div className="w-full flex flex-row justify-around gap-4">
           
            <div className="w-full px-2">
              <CardHeader className="space-y-2 text-center">
                <CardTitle className="text-2xl font-bold">
                  Payment Details
                </CardTitle>
                <CardDescription className="text-gray-500">
                  Enter your payment information securely
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="mb-6 px-4 py-2  bg-primary/5 rounded-lg border border-primary/10">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Package className="h-5 w-5 text-primary" />
                      <span className="font-medium">{channelName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <DollarSign className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg">{channelPrice?.toLocaleString()}</span>
                      <span className="text-sm text-muted-foreground"></span>
                    </div>
                  </div>
                </div>

                {/* <Separator className="my-6" /> */}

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

                  <Button type="submit" className="w-full" disabled={!stripe || isProcessing}>
                    {isProcessing ? "Processing..." : `Pay $${channelPrice}`}
                  </Button>
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      router.back();
                    }}
                    variant="outline"
                    className="w-full"
                    disabled={isProcessing}
                  >
                    Cancel
                  </Button>
                </form>
                <div className="mt-4 w-full flex flex-row justify-center items-center">
                  <Image
                    alt="OnTrack Agent Logo"
                    src="/images/common-img/stripeSecure.png"
                    width={520}
                    height={42}
                    className="object-contain !h-auto"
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

export default ChannelPaymentForm;
