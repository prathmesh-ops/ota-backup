import React from "react";
import {
  Elements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useRouter } from "next/router";
import ChannelPaymentForm from "@/components/channel/ChannelPaymentForm";
import UpdatePaymentMethod from "@/components/paymentsCommon/updatePayment";

const Index = () => {
  const router=useRouter()
  const {id,slug,channel_id,promoted_Id}=router?.query
  const STRIPE_SECRET_KEY:any =process.env.NEXT_PUBLIC_PUBLISH_KEY;
  const stripePromise = loadStripe(STRIPE_SECRET_KEY);
  // Decode the string
  //@ts-ignore
const decodedString = decodeURIComponent(slug);
const clientSecretInfo =
typeof window !== "undefined" && localStorage.getItem("clientUpdate")
  ? JSON.parse(localStorage?.getItem("clientUpdate") || "")
  : null;
// Split the string by '='
const parts = decodedString.split("=")

const options = {
  clientSecret:clientSecretInfo?.clientSecret,
};
  return (
    <div>
      <Elements stripe={stripePromise} options={options}><UpdatePaymentMethod/></Elements>
    </div>
  );
};

export default Index;
