import React from "react";
import {
  Elements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { useRouter } from "next/router";
import ChannelPaymentForm from "@/components/channel/ChannelPaymentForm";

const Index = () => {
  const router=useRouter()
  const {id,slug,channel_id,promoted_Id}=router?.query
  const STRIPE_SECRET_KEY:any =process.env.NEXT_PUBLIC_PUBLISH_KEY;
  const stripePromise = loadStripe(STRIPE_SECRET_KEY);
  // Decode the string
  //@ts-ignore
const decodedString = decodeURIComponent(slug);

// Split the string by '='
const parts = decodedString?.split("=")
  return (
    <div>
      <Elements stripe={stripePromise}><ChannelPaymentForm id={id} channelName={parts[0]} channelPrice={parts[1]} channelId={channel_id} promoted_id={promoted_Id}/></Elements>
    </div>
  );
};

export default Index;
