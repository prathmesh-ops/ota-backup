import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Check,
  CircleCheck,
  CreditCard,
  SquareArrowOutUpRight,
} from "lucide-react";
import Crown from "../../public/images/crown.svg";
import Image from "next/image";
import { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import { useAuth } from "@/context/auth-context";
import { useRouter } from "next/router";
import Loader from "@/components/common/LoaderTwo";
import { PLAN_LIST, transformPlanToPayload } from "@/constants/utils/categoryListOptions";
import { currentDate, nextSubscribedDate } from "@/constants/utils/date";

interface Plan {
  title: string;
  price: number;
  features: string[];
  isMostPopular: boolean;
  stripePriceId: string;
  id: any;
}
const PaymentInfo = () => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const { user, loading: authLoading } = useAuth();
  const [clientSecret, setClientSecret] = useState("");
  const [cardInfo,setCardInfo]=useState<any>({})
  const router = useRouter();
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  useEffect(() => {
    setLoading(true);
    const getPlans = async () => {
      try {
        const result = await Api.fetchPlans();
        if (result.status) {
          const filteredPlans = result?.data.map((plan: any) => ({
            title: plan.name,
            price: plan.price,
            id: plan.id,
            //@ts-ignore
            features: PLAN_LIST[`${plan.name}`],
            isMostPopular: plan.tier_level === 2,
            stripePriceId: plan.stripe_price_id,
          }));

          setPlans(filteredPlans.slice(0, 3));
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
  useEffect(()=>{
    const getInfo=async()=>{
      try{
        const response =await Api.getCardDetails()
        if(response.status){

          setCardInfo(response.data)
        }
      }catch(error){

      }
    }
    getInfo()
  },[])
  const manageProfile = async () => {
    if (userData?.user_profile?.profile_completion === 100) {
      const response = await Api.managePayoutsUrl();
      if (response?.data?.loginUrl) {
        window.open(response.data.loginUrl, "_blank");
      } else {

      }
    }
  };
  const downLoadPayments=async()=>{
    const payload={
      creator_id:userData?.id
    }
    const response =await Api.updateStrpeDetails(payload)
    if(response.status){
      if (typeof window !== "undefined"){
        // window.location.href = response.data.returnUrl;
        localStorage.setItem("clientUpdate",JSON.stringify(response.data))
        router.push("/payments/update-payments")
      }
    }
  }
  return (
    <div className="min-h-screen bg-white py-2 px-4 sm:px-6 lg:px-6">
      <div className="text-[20px] font-semibold text-black mb-3">
        Recurring Subscription Details
      </div>
      {loading ? (
        <Loader />
      ) : (
        <div className="w-full mx-auto">
          <div className="space-y-8">
            {/* Subscription Details Card */}
            <Card className="border rounded-xl bg-[#F9FAFB] border-[#EDEDED]">
              <CardHeader className="px-3 py-3 border-b shadow-[#0000000F] ">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3 items-start">
                    <div className="rounded-lg bg-white w-[50px] border border-[#F3B51880] h-[50px] flex justify-center items-center">
                      <Crown className="w-[24px] h-[33px]" alt="crown" />
                    </div>
                    <div className="text-left">
                      <h2 className="text-[16px] font-semibold mb-1">
                        {
                         userData?.plan_name
                        }
                      </h2>
                      <p className="text-[12px] font-medium text-[#64748B]">
                        Next billing on {currentDate(userData?.plan_expiry)}
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-[13px] font-medium text-[#374151] mb-1">
                      Price
                    </p>
                    <p className="text-[14px] font-medium text-black">
                      $
                      {
                        plans?.filter(
                          (item) => userData?.package?.package_id === item.id
                        )?.[0]?.price || userData?.plan_price
                      }
                    </p>
                  </div>
                  <div>
                    <p className="text-[13px] text-[#374151] font-medium mb-1">
                      Card Info
                    </p>
                    <div className="flex items-center gap-2">
                      <CreditCard className="h-4 w-4 " />
                      <span className="text-[14px] text-black font-medium">
                        xxx-xxx-xxx-{cardInfo?.card?.last4}
                      </span>
                      <Button
                        variant="link"
                        onClick={()=>downLoadPayments()}
                        className="text-[#D71E3A] h-auto p-0 text-[12px] font-semibold underline"
                      >
                        UPDATE CARD
                      </Button>
                    </div>
                  </div>
                  {/* <div className="flex gap-3">
                    <Button variant="outline" className="text-sm font-normal">
                      Cancel Plan
                    </Button>
                    <Button className="bg-red-500 hover:bg-red-600 text-sm font-normal">
                      Change Plan
                    </Button>
                  </div> */}
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                <div className="grid grid-cols-2 gap-8 mb-8"></div>

                <div className=" gap-4">
                  <div className="grid grid-cols-3 gap-4">
                    {plans
                      ?.filter(
                        (item) => userData?.package?.package_id === item.id
                      ).length>0 ? plans
                      ?.filter(
                        (item) => userData?.package?.package_id === item.id
                      )?.[0]
                      ?.features?.map((plan: any) => {
                        
                        return (
                          <div
                            key={plan?.id}
                            className="flex flex-row items-start gap-2"
                          >
                            <div>
                              {" "}
                              <Check className="!h-5 !w-5 text-green-500" />
                            </div>
                            <div className="text-sm text-gray-600">{plan}</div>
                          </div>
                        );
                      }):transformPlanToPayload(userData?.package)
                      ?.features?.map((plan: any) => {
                        
                        return (
                          <div
                            key={plan?.id}
                            className="flex flex-row items-start gap-2"
                          >
                            <div>
                              {" "}
                              <Check className="!h-5 !w-5 text-green-500" />
                            </div>
                            <div className="text-sm text-gray-600">{plan}</div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payment History Card */}
            <Card className="border rounded-xl">
              <CardHeader className="px-6 pt-6 pb-0">
                <div className="flex justify-between items-center">
                  <div className="text-left">
                    <h2 className="text-lg font-semibold">
                      Receive Payments on
                    </h2>
                    <p className="text-sm text-gray-500">
                      Stripe Express Account
                    </p>
                  </div>
                  <Image
                    src="/images/common-img/stripePowered.svg"
                    alt="Stripe Logo"
                    className="h-16"
                    width={200}
                    height={100}
                  />
                </div>
              </CardHeader>
              <CardContent className="p-6 pt-0">
                {userData?.user_profile?.profile_completion >= 80 && (
                  <div className="mt-6">
                    <div className="text-[#64748B] text-[14px] font-medium mt-1">
                      {userData?.user_profile?.profile_completion === 80?"Connect to stripe to enable seamless and secure payment processing for a better service experience.": "Connected with Stripe to enable seamless and secure payment processing for a better service experience."}
                    </div>
                    <div className="flex flex-row justify-between items-center gap-4 px-6">
                     {userData?.user_profile?.profile_completion === 100 && <Button
                        variant="ghost"
                        className=" bg-none hover:bg-white hover:text-[#34A853]  mt-3 w-[125px] text-[#34A853] h-[35px] text-[18px] font-medium  p-0"
                      >
                        <CircleCheck className="!w-6 !h-6" /> Stripe Connected
                      </Button>}
                      <Button
                        onClick={manageProfile}
                        className=" bg-[#635BFF] hover:bg-[#635BFF] mt-3 w-[160px] h-[34px] text-[14px] font-medium"
                      >
                        Manage Payouts
                        <SquareArrowOutUpRight className="!w-3 !h-3" />{" "}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentInfo;
