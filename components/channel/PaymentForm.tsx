// @ts-nocheck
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { PricingCard } from "../common/PricingCards";
import { getAccountInfo } from "@/constants/utils/apiUtils";

const PaymentForm = ({ id, slug, isChannel }: any) => {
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
  const importedCoupon=process.env.NEXT_PUBLIC_IMPORTED_COUPON;
  const campaignCoupon=process.env.NEXT_PUBLIC_CAMPAIGN_COUPON;
  // Always show coupon code field to support auto-application
  const showCouponCode = true;
  // Ref to track if we've already validated the coupon to prevent multiple API calls
  const couponValidatedRef = useRef(false);
  // Regular submission handler
  const accountInfo = getAccountInfo();
  // @ts-ignore - We know the structure of the user info object
  const isImported =
    accountInfo && typeof accountInfo === "object"
      ? accountInfo.is_imported
      : false;
  // @ts-ignore - We know the structure of the user info object
  const isCampaign =
    accountInfo && typeof accountInfo === "object"
      ? accountInfo.campaign && accountInfo.campaign !== "null"
      : false;
  const handleRegularSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!stripe || !elements) {
      toast.error("Stripe has not been properly initialized.");
      return;
    }
    setIsProcessing(true);

    try {
      // Step 1: If coupon code is entered, validate it first
      if (promoCode?.trim() && couponValidationStatus !== "valid") {
        // Set validating state to prevent UI flicker
        setIsValidatingCoupon(true);
        setCouponValidationStatus("validating");

        // Force validation to ensure we have the latest result
        const validationResult = await validateCouponCode(true);

        // If validation failed, stop the payment process
        if (
          validationResult === "invalid" ||
          couponValidationStatus === "invalid"
        ) {
          setIsProcessing(false);
          return;
        }
      }

      // Step 2: Get the plan ID from the selected plan
      const planId = plans.filter((info) => info.title === slug)?.[0]?.id;
      if (!planId) {
        toast.error("Could not find the selected plan.");
        setIsProcessing(false);
        return;
      }

      // Step 3: Call the subscription API with the validated coupon code
      const subscriptionPayload = {
        package_id: planId,
      };

      // Add coupon_code if it's valid or if it's auto-applied for imported accounts or campaign users
      if (
        (couponValidationStatus === "valid" && promoCode?.trim()) ||
        (getAccountInfo()?.is_imported &&
          slug === "Super Star Plan" &&
          promoCode === importedCoupon) ||
        (getAccountInfo()?.campaign &&
          slug === "Super Star Plan" &&
          promoCode === campaignCoupon) || couponDiscount === 100
      ) {
        subscriptionPayload.coupon_code = promoCode.trim();
      }

      // Check if user is imported or has campaign flag
      const accountInfo = getAccountInfo();
      // @ts-ignore - We know the structure of the user info object
      const isImported =
        accountInfo && typeof accountInfo === "object"
          ? accountInfo.is_imported
          : false;
      // @ts-ignore - We know the structure of the user info object
      const isCampaign =
        accountInfo && typeof accountInfo === "object"
          ? accountInfo.campaign && accountInfo.campaign !== "null"
          : false;

      if (isImported || isCampaign || couponDiscount===100) {
        // First, call the subscription API to ensure it's processed before handling payment
        const subscriptionResponse = await Api.subscription(
          subscriptionPayload
        );

        if (!subscriptionResponse.status) {
          toast.error(
            subscriptionResponse.data?.message ||
              "Failed to create subscription."
          );
          setIsProcessing(false);
          return;
        }

        // Store the client secret in localStorage

        if (subscriptionResponse.status) {
          if (typeof window !== "undefined") {
            // window.location.href = response.data.returnUrl;
            localStorage.setItem(
              "clientUpdate",
              JSON.stringify(subscriptionResponse.data.clientSecret)
            );
            router.push(`/payments/complete-payment/${slug}/${id}`);
          }
        }
      } else {
        // Regular flow for non-imported users
        // Call the subscription API to get a new client secret
        const subscriptionResponse = await Api.subscription(
          subscriptionPayload
        );
        if (!subscriptionResponse.status) {
          toast.error(
            subscriptionResponse.data?.message ||
              "Failed to create subscription."
          );
          setIsProcessing(false);
          return;
        }
        if (subscriptionResponse?.data?.isFullyDiscounted) {
          if (typeof window !== "undefined") {
            const getData = await Api.setUpStripeAccount();
            if (getData.status && getData?.data?.onboardingUrl) {
              window.location.href = getData.data.onboardingUrl;
            } else {
              const getDataInfo = await Api.setUpStripeAccountRefresh();
              if (getDataInfo?.data?.onboardingUrl) {
                window.location.href = getDataInfo.data.onboardingUrl;
              } else {
                router.push("/video-creator-dashboard");
              }
            }

            // Clean up
            localStorage?.removeItem("clientKey");
          }
        } else {
          // Step 4: Store the client secret in localStorage
          const newClientSecret = subscriptionResponse.data.clientSecret;
          localStorage.setItem("clientKey", newClientSecret);

          // Step 5: Create a payment method using the CardElement
          const { paymentMethod, error: paymentMethodError } =
            await stripe.createPaymentMethod({
              type: "card",
              card: elements.getElement(CardElement)!,
              billing_details: { email },
            });

          if (paymentMethodError) {
            toast.error(
              paymentMethodError?.message || "An error occurred with your card."
            );
            setIsProcessing(false);
            return;
          }

          const cardElement = elements.getElement(CardElement);

          // Step 6: Confirm the payment with the new Payment Intent
          const paymentOptions = {
            payment_method: {
              card: cardElement,
            },
          };

          // Determine if this is a PaymentIntent or SetupIntent based on the client secret prefix
          const isSetupIntent =
            newClientSecret && newClientSecret.startsWith("seti_");

          let result;

          // Step 7: Process the payment with the correct confirmation method based on intent type
          if (isSetupIntent) {
            // For SetupIntent, use the payment method ID with confirmSetup
            result = await stripe.confirmSetup({
              elements,
              clientSecret: newClientSecret,
              confirmParams: {
                payment_method: paymentMethod.id,
                return_url: window.location.origin + "/video-creator-dashboard",
              },
            });
          } else {
            // For PaymentIntent, use confirmCardPayment
            result = await stripe.confirmCardPayment(
              newClientSecret,
              paymentOptions
            );
          }

          if (result.error) {
            toast.error(
              result.error.message ||
                "An error occurred while processing the payment."
            );
            setIsProcessing(false);
          } else if (
            result?.paymentIntent?.status === "succeeded" ||
            result?.setupIntent?.status === "succeeded"
          ) {
            // Payment successful
            toast.success("Payment successful!");

            // Step 8: Complete the onboarding process
            if (typeof window !== "undefined") {
              const getData = await Api.setUpStripeAccount();
              if (getData.status && getData?.data?.onboardingUrl) {
                window.location.href = getData.data.onboardingUrl;
              } else {
                const getDataInfo = await Api.setUpStripeAccountRefresh();
                if (getDataInfo?.data?.onboardingUrl) {
                  window.location.href = getDataInfo.data.onboardingUrl;
                } else {
                  router.push("/video-creator-dashboard");
                }
              }

              // Clean up
              localStorage?.removeItem("clientKey");
            }
          } else {
            const status =
              result?.paymentIntent?.status || result?.setupIntent?.status;
            toast.warning("Payment status: " + status);
            setIsProcessing(false);
          }
        }
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("An unexpected error occurred. Please try again.");
      setIsProcessing(false);
    }
  };

  // Enterprise submission handler
  const handleEnterpriseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) {
      toast.error("Stripe has not been properly initialized.");
      return;
    }
    setIsProcessing(true);

    try {
      // Step 1: If coupon code is entered, validate it first
      if (promoCode.trim() && couponValidationStatus !== "valid") {
        // Set validating state to prevent UI flicker
        setIsValidatingCoupon(true);
        setCouponValidationStatus("validating");

        // Force validation to ensure we have the latest result
        const validationResult = await validateCouponCode(true);

        // If validation failed, stop the payment process
        if (
          validationResult === "invalid" ||
          couponValidationStatus === "invalid"
        ) {
          setIsProcessing(false);
          return;
        }
      }

      // Check if user is imported
      const accountInfo = getAccountInfo();
      // @ts-ignore - We know the structure of the user info object
      const isImported =
        accountInfo && typeof accountInfo === "object"
          ? accountInfo.is_imported
          : false;
      // @ts-ignore - We know the structure of the user info object
      const isCampaign =
        accountInfo && typeof accountInfo === "object"
          ? accountInfo.campaign && accountInfo.campaign !== "null"
          : false;

      if (isImported) {
        // First, call the subscription API to ensure it's processed before handling payment
        const subscriptionPayload = {
          package_id: planId,
        };

        // Add coupon_code if it's valid or if it's auto-applied for imported accounts or campaign users
        if (
          (couponValidationStatus === "valid" && promoCode?.trim()) ||
          (isImported &&
            slug === "Super Star Plan" &&
            promoCode === importedCoupon) ||
          (isCampaign &&
            slug === "Super Star Plan" &&
            promoCode === campaignCoupon)
        ) {
          subscriptionPayload.coupon_code = promoCode.trim();
        }

        // Call subscription API first
        const subscriptionResponse = await Api.subscription(
          subscriptionPayload
        );

        if (!subscriptionResponse.status) {
          toast.error(
            subscriptionResponse.data?.message ||
              "Failed to create subscription."
          );
          setIsProcessing(false);
          return;
        }

        // For imported users, we need to send card details to Stripe directly
        const cardElement = elements.getElement(CardElement);

        // Create a payment method using the CardElement
        const { paymentMethod, error: paymentMethodError } =
          await stripe.createPaymentMethod({
            type: "card",
            card: cardElement!,
            billing_details: { email },
          });

        if (paymentMethodError) {
          toast.error(
            paymentMethodError?.message || "An error occurred with your card."
          );
          setIsProcessing(false);
          return;
        }

        // After successful subscription API call, proceed with payment method update
        const payload = {
          // @ts-ignore - We know the structure of the user info object
          creator_id:
            accountInfo && typeof accountInfo === "object"
              ? accountInfo.id
              : null,
        };

        const updateResponse = await Api.updateStrpeDetails(payload);

        if (!updateResponse.status) {
          toast.error(
            updateResponse.data?.message || "Failed to update payment details."
          );
          setIsProcessing(false);
          return;
        }

        // Store the client secret in localStorage
        localStorage.setItem(
          "clientUpdate",
          JSON.stringify(updateResponse.data)
        );

        // Determine if this is a PaymentIntent or SetupIntent based on the client secret prefix
        const clientSecret = updateResponse.data.clientSecret;
        const isSetupIntent = clientSecret && clientSecret.startsWith("seti_");

        let result;

        // Process the payment with the correct confirmation method based on intent type
        if (isSetupIntent) {
          // For SetupIntent, use the payment method ID with confirmSetup
          result = await stripe.confirmSetup({
            elements,
            clientSecret: clientSecret,
            confirmParams: {
              payment_method: paymentMethod.id,
              return_url: window.location.origin + "/video-creator-dashboard",
            },
          });
        } else {
          // For PaymentIntent, use confirmCardPayment
          result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: {
              card: cardElement!,
            },
          });
        }

        if (result.error) {
          toast.error(
            result.error.message ||
              "An error occurred while processing the payment."
          );
          setIsProcessing(false);
        } else if (
          result?.paymentIntent?.status === "succeeded" ||
          result?.setupIntent?.status === "succeeded"
        ) {
          // Payment successful
          toast.success("Payment details updated successfully!");

          // Complete the onboarding process
          if (typeof window !== "undefined") {
            const getData = await Api.setUpStripeAccount();
            if (getData.status && getData?.data?.onboardingUrl) {
              window.location.href = getData.data.onboardingUrl;
            } else {
              const getDataInfo = await Api.setUpStripeAccountRefresh();
              if (getDataInfo?.data?.onboardingUrl) {
                window.location.href = getDataInfo.data.onboardingUrl;
              } else {
                router.push("/video-creator-dashboard");
              }
            }

            // Clean up
            localStorage?.removeItem("clientUpdate");
          }
        } else {
          const status =
            result?.paymentIntent?.status || result?.setupIntent?.status;
          toast.warning("Payment status: " + status);
          setIsProcessing(false);
        }
      } else {
        // For enterprise plans, we use the client secret that was already stored in localStorage
        // This is set when the user navigates to the payment page from the pricing page
        const newClientSecret = localStorage.getItem("clientKey");

        if (!newClientSecret) {
          toast.error("Payment session not found. Please try again.");
          setIsProcessing(false);
          return;
        }

        // Step 5: Create a payment method using the CardElement
        const { paymentMethod, error: paymentMethodError } =
          await stripe.createPaymentMethod({
            type: "card",
            card: elements.getElement(CardElement)!,
            billing_details: { email },
          });

        if (paymentMethodError) {
          toast.error(
            paymentMethodError?.message || "An error occurred with your card."
          );
          setIsProcessing(false);
          return;
        }

        const cardElement = elements.getElement(CardElement);

        // Step 6: Confirm the payment with the new Payment Intent
        const paymentOptions = {
          payment_method: {
            card: cardElement,
          },
        };

        // Determine if this is a PaymentIntent or SetupIntent based on the client secret prefix
        const isSetupIntent =
          newClientSecret && newClientSecret.startsWith("seti_");

        let result;

        // Step 7: Process the payment with the correct confirmation method based on intent type
        if (isSetupIntent) {
          // For SetupIntent, use the payment method ID with confirmSetup
          result = await stripe.confirmSetup({
            elements,
            clientSecret: newClientSecret,
            confirmParams: {
              payment_method: paymentMethod.id,
              return_url: window.location.origin + "/video-creator-dashboard",
            },
          });
        } else {
          // For PaymentIntent, use confirmCardPayment
          result = await stripe.confirmCardPayment(
            newClientSecret,
            paymentOptions
          );
        }

        if (result.error) {
          toast.error(
            result.error.message ||
              "An error occurred while processing the payment."
          );
          setIsProcessing(false);
        } else if (
          result?.paymentIntent?.status === "succeeded" ||
          result?.setupIntent?.status === "succeeded"
        ) {
          // Payment successful
          toast.success("Payment successful!");

          // Step 8: Complete the onboarding process
          if (typeof window !== "undefined") {
            const getData = await Api.setUpStripeAccount();
            if (getData.status && getData?.data?.onboardingUrl) {
              window.location.href = getData.data.onboardingUrl;
            } else {
              const getDataInfo = await Api.setUpStripeAccountRefresh();
              if (getDataInfo?.data?.onboardingUrl) {
                window.location.href = getDataInfo.data.onboardingUrl;
              } else {
                router.push("/video-creator-dashboard");
              }
            }

            // Clean up
            localStorage?.removeItem("clientKey");
          }
        } else {
          const status =
            result?.paymentIntent?.status || result?.setupIntent?.status;
          toast.warning("Payment status: " + status);
          setIsProcessing(false);
        }
      }
    } catch (error) {
      console.error("Payment error:", error);
      toast.error("An unexpected error occurred. Please try again.");
      setIsProcessing(false);
    }
  };

  // Main submit handler that determines which function to call
  const handleSubmit = async (e: React.FormEvent) => {
    // Check if it's an enterprise plan
    const isEnterprise = router.pathname.includes("enterprise");

    if (isEnterprise) {
      await handleEnterpriseSubmit(e);
    } else {
      await handleRegularSubmit(e);
    }
  };
  // Debounce function to prevent multiple rapid calls
  const debounce = (func, wait) => {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  };

  // Function to validate coupon code - using useCallback to prevent recreation on each render
  const validateCouponCode = useCallback(
    async (forceValidation = false) => {
      // If the coupon has already been validated and we're not forcing validation, skip
      if (couponValidatedRef.current && !forceValidation) {
        return;
      }

      // Plan validation check
      if (slug !== "Super Star Plan") {
        toast.error("Coupon code is not applicable for this plan.");
        return;
      }

      // Empty coupon check
      if (!promoCode?.trim()) {
        setCouponValidationStatus("idle");
        setCouponDiscount(null);
        setDiscountedPrice(null);
        return;
      }

      // Check if this is an auto-applied coupon for imported account or campaign user
      const accountInfo = getAccountInfo();
      // @ts-ignore - We know the structure of the user info object
      const isImported =
        accountInfo && typeof accountInfo === "object"
          ? accountInfo.is_imported
          : false;
      // @ts-ignore - We know the structure of the user info object
      const isCampaign =
        accountInfo && typeof accountInfo === "object"
          ? accountInfo.campaign && accountInfo.campaign !== "null"
          : false;

      const isAutoApplied =
        (isImported &&
          slug === "Super Star Plan" &&
          promoCode?.trim() === importedCoupon) ||
        (isCampaign &&
          slug === "Super Star Plan" &&
          promoCode?.trim() === campaignCoupon);

      try {
        // If already validating, don't start another validation
        if (isValidatingCoupon) {
          return;
        }

        // Set validating state first to prevent UI flickering
        setIsValidatingCoupon(true);
        setCouponValidationStatus("validating");

        // Small delay to ensure UI updates before API call
        await new Promise((resolve) => setTimeout(resolve, 50));

        const response = await Api.validateCoupon(promoCode?.trim());

        if (response.status && response.data) {
          // Mark as validated to prevent duplicate API calls
          couponValidatedRef.current = true;

          // Extract discount percentage from the response
          // The API might return the discount in different formats, so we handle both possibilities
          let discountPercentage = 0;

          if (response.data.discount && response.data.discount.percent_off) {
            // Stripe format
            discountPercentage = response.data.discount.percent_off;
          } else if (response.data.discount_percentage) {
            // Custom format
            discountPercentage = response.data.discount_percentage;
          }

          setCouponDiscount(discountPercentage);

          // Calculate discounted price if we have a discount percentage
          if (discountPercentage && id) {
            const originalPrice = parseFloat(id as string);
            const discountAmount = (originalPrice * discountPercentage) / 100;
            setDiscountedPrice(originalPrice - discountAmount);
          }

          // Only show success toast if not auto-applied
          if (!isAutoApplied) {
            toast.success(`Coupon applied: ${discountPercentage}% discount`);
          }

          // Set status after all other state updates to prevent UI flicker
          setCouponValidationStatus("valid");
        } else {
          couponValidatedRef.current = false;
          setCouponDiscount(null);
          setDiscountedPrice(null);

          // Only show error toast if not auto-applied
          if (!isAutoApplied) {
            toast.error(response.data?.message || "Invalid coupon code");
          }

          // Set status after all other state updates to prevent UI flicker
          setCouponValidationStatus("invalid");
        }
      } catch (error) {
        couponValidatedRef.current = false;
        setCouponDiscount(null);
        setDiscountedPrice(null);

        // Only show error toast if not auto-applied
        if (!isAutoApplied) {
          toast.error("Failed to validate coupon code");
        }

        // Set status after all other state updates to prevent UI flicker
        setCouponValidationStatus("invalid");
      } finally {
        // Small delay before changing validation state to prevent UI flicker
        setTimeout(() => {
          setIsValidatingCoupon(false);
        }, 100);
      }

      // Important: Return the validation status to the caller
      // This allows the handleSubmit function to know if validation succeeded
      return couponValidationStatus;
    },
    [promoCode, slug, id, isValidatingCoupon, couponValidationStatus]
  );

  // Debounced version of validateCouponCode to prevent rapid firing
  const debouncedValidateCoupon = useCallback(
    debounce((forceValidation) => {
      // Only validate the coupon, don't trigger subscription API
      return validateCouponCode(forceValidation);
      // The subscription API will only be called when the user clicks Subscribe
    }, 300),
    [validateCouponCode]
  );

  // Reset coupon validation when promo code changes
  useEffect(() => {
    if (promoCode?.trim() === "") {
      setCouponValidationStatus("idle");
      setCouponDiscount(null);
      setDiscountedPrice(null);
      couponValidatedRef.current = false;
    }
  }, [promoCode]);

  // Auto-apply coupon code for imported accounts or campaign users with Super Star Plan
  useEffect(() => {
    // Only run this once when plans are loaded and not loading
    if (loading || plans.length === 0 || couponValidatedRef.current) {
      return;
    }

    const autoApplyCoupon = async () => {
      try {
        const accountInfo = getAccountInfo();
        // @ts-ignore - We know the structure of the user info object
        const isImported =
          accountInfo && typeof accountInfo === "object"
            ? accountInfo.is_imported
            : false;
        // @ts-ignore - We know the structure of the user info object
        const isCampaign =
          accountInfo && typeof accountInfo === "object"
            ? accountInfo.campaign && accountInfo.campaign !== "null"
            : false;

        // Check if user is imported and selected plan is Super Star Plan
        if (isImported && slug === "Super Star Plan") {
          // Set the coupon code for imported users
          setPromoCode(importedCoupon);

          // Small delay to ensure state updates before validation
          setTimeout(async () => {
            // Validate the coupon - this will only run once due to our ref check
            // Just validate the coupon but don't proceed with subscription
            await validateCouponCode(true);
            // The subscription API will only be called when the user clicks Subscribe
          }, 300);
        }
        // Check if user is from campaign and selected plan is Super Star Plan
        else if (isCampaign && slug === "Super Star Plan") {
          // Set the coupon code for campaign users
          setPromoCode(campaignCoupon);

          // Small delay to ensure state updates before validation
          setTimeout(async () => {
            // Validate the coupon - this will only run once due to our ref check
            // Just validate the coupon but don't proceed with subscription
            await validateCouponCode(true);
            // The subscription API will only be called when the user clicks Subscribe
          }, 300);
        }
      } catch (error) {
        console.error("Error auto-applying coupon:", error);
      }
    };

    autoApplyCoupon();
  }, [loading, plans, slug]);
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
                            <span className="font-bold text-lg  text-gray-400">
                              {id}
                            </span>
                            <span className="text-sm text-gray-400">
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

                    {!isImported && !isCampaign && (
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
                    )}

                    {/* Coupon Code Input */}
                    {showCouponCode && (
                      <div className="space-y-2 mt-4">
                        <label
                          htmlFor="coupon-code"
                          className="flex items-center gap-2 text-sm font-medium text-gray-700"
                        >
                          <Package className="h-4 w-4 text-primary" />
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

                            if (isImported && slug === "Super Star Plan") {
                              return "Coupon Code (Auto-applied)";
                            } else if (
                              isCampaign &&
                              slug === "Super Star Plan"
                            ) {
                              return "Campaign Coupon (Auto-applied - 1 Month Free)";
                            } else {
                              return "Coupon Code (Optional)";
                            }
                          })()}
                        </label>
                        <div className="flex gap-2">
                          <Input
                            id="coupon-code"
                            type="text"
                            value={(() => {
                              const accountInfo = getAccountInfo();
                              // @ts-ignore - We know the structure of the user info object
                              const isImported =
                                accountInfo && typeof accountInfo === "object"
                                  ? accountInfo.is_imported
                                  : false;
                              // @ts-ignore - We know the structure of the user info object
                              const isCampaign =
                                accountInfo && typeof accountInfo === "object"
                                  ? accountInfo.campaign &&
                                    accountInfo.campaign !== "null"
                                  : false;

                              if (isImported || isCampaign) {
                                return "************";
                              }
                              return promoCode;
                            })()}
                            onChange={(e) => {
                              setPromoCode(e.target.value);
                              // Reset validation status when typing
                              if (couponValidationStatus === "invalid") {
                                setCouponValidationStatus("idle");
                              }
                            }}
                            placeholder="Enter coupon code"
                            className={`w-full h-[44px] transition-shadow focus:shadow-sm ${
                              couponValidationStatus === "valid"
                                ? "border-green-500 focus:border-green-500"
                                : couponValidationStatus === "invalid"
                                ? "border-red-500 focus:border-red-500"
                                : ""
                            }`}
                            disabled={
                              isValidatingCoupon ||
                              isProcessing ||
                              (() => {
                                const accountInfo = getAccountInfo();
                                // @ts-ignore - We know the structure of the user info object
                                const isImported =
                                  accountInfo && typeof accountInfo === "object"
                                    ? accountInfo.is_imported
                                    : false;
                                // @ts-ignore - We know the structure of the user info object
                                const isCampaign =
                                  accountInfo && typeof accountInfo === "object"
                                    ? accountInfo.campaign &&
                                      accountInfo.campaign !== "null"
                                    : false;
                                return (
                                  (isImported || isCampaign) &&
                                  slug === "Super Star Plan"
                                );
                              })()
                            }
                          />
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

                            if (!isImported && !isCampaign) {
                              return (
                                <Button
                                  type="button"
                                  variant="outline"
                                  onClick={() => {
                                    // Only validate the coupon, don't trigger subscription API
                                    debouncedValidateCoupon(true);
                                    // The subscription API will only be called when the user clicks Subscribe
                                  }}
                                  disabled={
                                    !promoCode?.trim() ||
                                    isValidatingCoupon ||
                                    isProcessing ||
                                    couponValidationStatus === "valid" ||
                                    ((isImported ||
                                      (accountInfo &&
                                      typeof accountInfo === "object"
                                        ? accountInfo.campaign &&
                                          accountInfo.campaign !== "null"
                                        : false)) &&
                                      slug === "Super Star Plan")
                                  }
                                  className="h-[44px] min-w-[100px]"
                                >
                                  {isValidatingCoupon
                                    ? "Validating..."
                                    : "Apply"}
                                </Button>
                              );
                            }
                            return null;
                          })()}
                        </div>

                        <div className="h-6 mt-1">
                          {couponValidationStatus === "valid" && (
                            <div className="text-sm text-green-600 flex items-center gap-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                              <span>
                                {(() => {
                                  const accountInfo = getAccountInfo();
                                  // @ts-ignore - We know the structure of the user info object
                                  const isImported =
                                    accountInfo &&
                                    typeof accountInfo === "object"
                                      ? accountInfo.is_imported
                                      : false;
                                  // @ts-ignore - We know the structure of the user info object
                                  const isCampaign =
                                    accountInfo &&
                                    typeof accountInfo === "object"
                                      ? accountInfo.campaign &&
                                        accountInfo.campaign !== "null"
                                      : false;

                                  if (
                                    isImported &&
                                    slug === "Super Star Plan" &&
                                    promoCode === importedCoupon
                                  ) {
                                    return "Discount automatically applied: ";
                                  } else if (
                                    isCampaign &&
                                    slug === "Super Star Plan" &&
                                    promoCode === campaignCoupon
                                  ) {
                                    return "Campaign discount applied: ";
                                  } else {
                                    return "Coupon applied: ";
                                  }
                                })()}
                                {couponDiscount}% discount
                                {discountedPrice !== null &&
                                  ` ($${discountedPrice.toFixed(2)})`}
                              </span>
                            </div>
                          )}

                          {couponValidationStatus === "invalid" && (
                            <div className="text-sm text-red-600 flex items-center gap-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"
                                />
                              </svg>
                              <span>Invalid coupon code</span>
                            </div>
                          )}

                          {couponValidationStatus === "validating" && (
                            <div className="text-sm text-blue-600 flex items-center gap-1">
                              <svg
                                className="animate-spin h-4 w-4"
                                xmlns="http://www.w3.org/2000/svg"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                ></circle>
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                ></path>
                              </svg>
                              <span>Validating coupon code...</span>
                            </div>
                          )}

                          {couponValidationStatus === "idle" &&
                            !getAccountInfo()?.is_imported &&
                            promoCode?.trim() && (
                              <p className="text-xs text-gray-500">
                                Click to validate your coupon code.
                              </p>
                            )}

                          {couponValidationStatus === "idle" &&
                            !getAccountInfo()?.is_imported &&
                            !promoCode?.trim() && (
                              <p className="text-xs text-gray-500">
                                If you have a coupon code, enter it above and
                                click "Apply" to validate.
                              </p>
                            )}
                        </div>
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    className="w-full h-[40px]"
                    disabled={!stripe || isProcessing}
                  >
                    {(() => {
                      if (isProcessing) {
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
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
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

export default PaymentForm;
// import React from 'react';

// const CheckoutForm = () => {
//   return (
//     <div>

//     </div>
//   );
// }

// export default CheckoutForm;
