import React from "react";
import {
  Elements,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import PaymentForm from "../../../../components/channel/PaymentForm";
import { useRouter } from "next/router";

const Index = () => {
  const router=useRouter()
  const {id,slug}=router?.query
  const STRIPE_SECRET_KEY:any =process.env.NEXT_PUBLIC_PUBLISH_KEY;
  const stripePromise = loadStripe(STRIPE_SECRET_KEY);
  return (
    <div>
      <Elements stripe={stripePromise}><PaymentForm id={id} slug={slug}/></Elements>
    </div>
  );
};

export default Index;
