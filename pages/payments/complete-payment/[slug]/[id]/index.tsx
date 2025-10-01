import React from "react";
import {
  Elements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useRouter } from "next/router";
import CompletePayment from "@/components/channel/completePayment";

const Index = () => {
  const router=useRouter()
  const {id,slug}=router?.query
  const STRIPE_SECRET_KEY:any =process.env.NEXT_PUBLIC_PUBLISH_KEY;
  const stripePromise = loadStripe(STRIPE_SECRET_KEY);
const clientSecretInfo =
typeof window !== "undefined" && localStorage.getItem("clientUpdate")
  ? JSON.parse(localStorage?.getItem("clientUpdate") || "")
  : null;
  const options = {
  clientSecret:clientSecretInfo,
};
  return (
    <div>
      <Elements stripe={stripePromise} options={options}><CompletePayment id={id} slug={slug}/></Elements>
    </div>
  );
};

export default Index;
