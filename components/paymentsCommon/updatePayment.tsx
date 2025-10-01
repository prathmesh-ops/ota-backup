import { useElements, useStripe } from "@stripe/react-stripe-js";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { Button } from "../ui/button";

export default function UpdatePaymentMethod() {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const router=useRouter();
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

  const handleSubmit = async (event: any) => {
    event.preventDefault();
    if (!stripe || !elements) return;

    setLoading(true);
    const result= await stripe.confirmSetup({
      elements,
      confirmParams: { return_url: clientSecret?.returnUrl },
    });

    if (result.error) {
      //@ts-ignore
      setErrorMessage(error.message);
      setLoading(false);
      router.push("/update-profile")
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 h-[calc(100vh-20vh)] flex items-center">
      <div className="w-[500px] border border-gray-500 p-5 rounded-3xl">

      <h2 className="text-lg font-semibold mb-4">Update Payment Method</h2>
      <form onSubmit={handleSubmit}>
        <div id="payment-element" className="mb-4"></div>
        <Button
          type="submit"
          className=" text-white rounded-md py-2 px-4 w-full font-semibold "
          disabled={loading}
        >
          {loading ? "Processing..." : "Update Payment Method"}
        </Button>
        {errorMessage && (
          <p className="text-red-600 mt-4 text-center">{errorMessage}</p>
        )}
      </form>
      </div>
    </div>
  );
}
