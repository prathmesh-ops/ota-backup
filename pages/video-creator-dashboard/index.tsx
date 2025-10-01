import React, { useEffect, useState } from "react";
import CircularProgress from "./CircularProcess"; // Ensure this path is correct
import { Button } from "@/components/ui/button"; // Ensure this path is correct
import VideoIcon, {
  PaymentIcon,
  StoreIcon,
  DiscountIcon,
} from "./FeatureIcons"; // Ensure this path is correct
import CommonDialog from "@/components/common/Dialog";
import { PricingCard } from "@/components/common/PricingCards";
import { useRouter } from "next/router";
import useUserData from "@/customHooks/useUserData";
import Image from "next/image";
import FeatureCard from "./FeatureCard";
import VideoItem from "./VideoItem";
import { withPrivate } from "@/utils/routeProtect";
import { useGlobal } from "@/context/gloabl-context";
import { SubscribeOta } from "@/components/common/SubscribeOta";
import Api from "@/services/ApiServices";
import { SetupStripeModal } from "@/components/common/SetupStripeModal";
import { Badge } from "@/components/ui/badge";
import { CircleAlert, SquareArrowOutUpRight } from "lucide-react";
import Loader from "@/components/common/Loader";
import { useAuth } from "@/context/auth-context";
import { toast } from "react-toastify";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ReactPlayer from "react-player";
import Pricing from "../pricing/pricing";
import { getAccountInfo, getAccountType } from "@/constants/utils/apiUtils";
import UpdatePaymentMethodPopup from "@/components/common/UpdatePaymentMethodPopup";

interface Feature {
  icon: JSX.Element;
  title: string;
  description: string;
  buttonText: string;
}

interface Video {
  id: string;
  title: string;
  duration: string;
  channel: string;
  views: string;
  thumbnail: string;
}
interface Plan {
  title: string;
  price: number;
  features: string[];
  isMostPopular: boolean;
  stripePriceId: string;
  id: any;
}
const VideoCreatorDashboard = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { profileStatus } = useGlobal();
  const [profilePercentage, setProfilePercentage] = useState(0);
  const [showSubscriptionModal, setShowSubScriptionModal] = useState(false);
  const [showStripeModal, setShowStripeModal] = useState(false);
  const [showPaymentMethodPopup, setShowPaymentMethodPopup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingFetch, setLoadingFetch] = useState(false);
  const [error, setError] = useState<any>(null);
  const [creator, setCreator] = useState(null);
  const [overview, setOverView] = useState(false);
  const [uploadMinuteData, setUploadMinuteData] = useState<any>(null);
  const [cardInfo, setCardInfo] = useState<any>(null);

  const router = useRouter();
  const storedUserData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUserDataString = localStorage.getItem("userInfo");
      const storedUserData = storedUserDataString
        ? JSON.parse(storedUserDataString)
        : null;

      const storedProfilePercentage =
        storedUserData?.user_profile?.profile_completion ?? 0;
      const maxProfilePercentage = Math.max(
        profileStatus ?? 0,
        storedProfilePercentage
      );
      setProfilePercentage(maxProfilePercentage);
      const getCreatorDetails = () => {
        // Fetch new data when ID changes
        setLoading(true);
        Api.getCreatorDetailsByIdPrivate(Number(storedUserData?.id))
          .then((response) => {
            if (response.status) {
              setCreator(response.data);
            }
          })
          .catch((error) => {})
          .finally(() => {
            setLoading(false);
          });
      };
      getCreatorDetails();
    }
  }, [profileStatus]);

  const setProfileInfo = async () => {
    const userInfo = await Api.authenticateUser();
    if (userInfo.status === true) {
      const updatedUserDataFfter = {
        ...userInfo.data,
      };
      localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
      const storedProfilePercentage =
        updatedUserDataFfter?.user_profile?.profile_completion ?? 0;
      const maxProfilePercentage = Math.max(
        profileStatus ?? 0,
        storedProfilePercentage
      );
      setProfilePercentage(maxProfilePercentage);
      setLoading(false);
    }
  };
  useEffect(() => {
    setLoading(true);
    if (typeof window !== "undefined") {
      setProfileInfo();
    }
  }, [router.pathname]);
  const handleCloseDialog = () => setIsDialogOpen(false);

  const features = [
    {
      icon: <VideoIcon className="w-full h-full" />,
      title: "Create Channels & Add Videos",
      description:
        "Set up your personalized channels, upload videos, and organize content to engage your audience and grow subscriber base.",
      buttonText: "Go to Channels",
      name: "channel",
    },
    {
      icon: <PaymentIcon className="w-full h-full" />,
      title: "Add Payment Information",
      description:
        "Enter your payment details to ensure you can receive payments when users purchase memberships or products from channels.",
      buttonText: "Setup Account",
      name: "profile",
    },
  ];
  const featuresFInal = [
    {
      icon: <VideoIcon className="w-full h-full" />,
      title: "Build Your Own Channel",
      description:
        "Create a personalized channel, customize its look, and start sharing content with your audience.",
      buttonText: "Go to Channels",
      name: "channel",
    },
    {
      icon: <PaymentIcon className="w-full h-full" />,
      title: "Create, Upload & Inspire",
      description:
        "Turn your ideas into engaging videos, share them with the world, and grow your audience",
      buttonText: "Go to Channels",
      name: "profile",
    },
  ];

  useEffect(() => {
    setLoadingFetch(true);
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
            highlighted: plan.name === "Super Star Plan" ? true : false,
          }));
          setPlans(
            filteredPlans?.sort((a: any, b: any) => a.id - b.id).slice(0, 3)
          );
        } else {
          setError("Failed to fetch plans. Please try again later.");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
        setLoadingFetch(false);
      }
    };

    getPlans();
  }, []);

  const handleBuy = async (
    stripePriceId: string,
    price: any,
    planId: number
  ) => {
    const packageInfo: any = {
      package_id: planId,
    };
    try {
      setLoading(true);
      const response = await Api.subscription(packageInfo);
      localStorage.setItem("clientKey", response.data.clientSecret);
      router.push(`/payments/${stripePriceId}/${price}`);
    } catch (err: any) {
      toast.error("Failed to process subscription");
    } finally {
      setLoading(false);
    }
  };

  const handlePlay = (videoId: string): void => {};

  const handleProfile = async () => {
    if (profilePercentage === 80 || profilePercentage === 100) {
      setShowStripeModal(true);
    } else {
      router.push("/profile");
    }
  };
  const onNavLink = (link: any) => {
    if (link === "profile") {
      // router.push("/update-profile");
      setShowStripeModal(true);
      return;
    }
    if (profilePercentage === 80 || profilePercentage === 100) {
      router.push("/channel");
    } else if (profilePercentage === 80) {
      setShowStripeModal(true);
    } else {
      setShowSubScriptionModal(true);
    }
  };
  const uploadVideoClick = () => {
    if (profilePercentage === 80 || profilePercentage === 100) {
      router.push("/channel");
    } else if (profilePercentage === 80) {
      setShowStripeModal(true);
    } else {
      setShowSubScriptionModal(true);
    }
  };
  // function openArcadePopup() {
  //   // Get screen width and height
  //   if (typeof window !== "undefined") {
  //     // Define popup dimensions
  //     const popupWidth = 800;
  //     const popupHeight = 600;

  //     // Get the screen width and height
  //     const screenLeft =
  //       window.screenLeft !== undefined ? window.screenLeft : window.screenX;
  //     const screenTop =
  //       window.screenTop !== undefined ? window.screenTop : window.screenY;

  //     const screenWidth =
  //       window.innerWidth ||
  //       document.documentElement.clientWidth ||
  //       screen.width;
  //     const screenHeight =
  //       window.innerHeight ||
  //       document.documentElement.clientHeight ||
  //       screen.height;

  //     // Calculate center position
  //     const left = screenLeft + (screenWidth - popupWidth) / 2;
  //     const top = screenTop + (screenHeight - popupHeight) / 2;

  //     // Open popup window
  //     const popup = window.open(
  //       "https://app.arcade.software/share/jM9bl9zlQn8QQb6JdTWf",
  //       "ArcadePopup",
  //       `width=${popupWidth},height=${popupHeight},left=${left},top=${top},resizable=yes,scrollbars=yes`
  //     );

  //     // Handle popup blocking
  //     if (!popup) {
  //       alert("Popup blocked! Please allow popups for this site.");
  //     }
  //   }
  // }
  function openArcadePopup() {
    setOverView(true);
  }
  useEffect(() => {
    const getUploadMinutes = async () => {
      //@ts-ignore
      const response = await Api.getUploadMinutes(getAccountInfo()?.id);
      if (response.status) {
        setUploadMinuteData(response.data);
      }
    };
    getUploadMinutes();
  }, []);

  useEffect(() => {
    const getCardDetails = async () => {
      try {
        const response = await Api.getCardDetails();
        if (response.status) {
          setCardInfo(response.data);

          // If profile completion is 80 and no card info is available, show the popup immediately
          if (profilePercentage === 80 && !response.data?.card?.last4) {
            setShowPaymentMethodPopup(true);

            // Reset dashboard visit time when landing on the dashboard
            localStorage.removeItem("dashboard_visit_time");
          }
        } else {
          // If API call was successful but no data or error, still check if we need to show popup
          if (profilePercentage === 80) {
            setShowPaymentMethodPopup(true);
            localStorage.removeItem("dashboard_visit_time");
          }
        }
      } catch (error) {
        console.error("Error fetching card details:", error);
        // Even on error, if profile completion is 80, show the popup
        if (profilePercentage === 80) {
          setShowPaymentMethodPopup(true);
          localStorage.removeItem("dashboard_visit_time");
        }
      }
    };

    if (profilePercentage === 80) {
      getCardDetails();
    }
  }, [profilePercentage]);
  if (loading) {
    return (
      <div>
        <Loader />
      </div>
    );
  }
  return (
    <div className="min-h-screen">
      <header className="text-white pb-4 flex justify-between items-center flex-wrap sm:gap-0 gap-3">
        <h1 className="text-2xl font-bold ">Dashboard</h1>
        <div className="flex space-x-4">
          {/* {
            //@ts-ignore
            getAccountInfo()?.user_profile?.profile_completion >= 80 && (
              <Button className="bg-[#4A4A4A] hover:bg-[#4A4A4A] cursor-default h-full text-[16px] py-3 font-bold">
                <div>Storage</div>
                <div>
                  <CircleAlert className="!w-[24px] !h-[24px]" />
                </div>
                <div>
                  {uploadMinuteData?.total_minutes}min{" "}
                  <span className="text-[#E4E4E4] font-medium">of</span>{" "}
                  {uploadMinuteData?.total_video_minutes}min{" "}
                  <span className="text-[#E4E4E4] font-medium">used</span>
                </div>
              </Button>
            )
          } */}
          <Button
            variant="secondary"
            className="bg-white hover:bg-white text-primary-default !px-4 !py-3 !h-fit"
            onClick={uploadVideoClick}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-upload sm:!w-4 sm:!h-4 !w-5 !h-5"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="17 8 12 3 7 8" />
              <line x1="12" x2="12" y1="3" y2="15" />
            </svg>
            <span> Upload Video </span>
          </Button>
          <Button onClick={uploadVideoClick} className="!px-4 !py-3 !h-fit">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-plus sm:!w-4 sm:!h-4 !w-5 !h-5"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>
            <span className="sm:block hidden ">Create Channel </span>
          </Button>
        </div>
      </header>

      <section className="space-y-4">
        <div className="bg-white rounded-xl md:p-6 p-3 shadow-lightShadow">
          <div className="flex justify-between items-center md:flex-row flex-col md:space-x-4 space-x-0 md:space-y-0 space-y-4 mb-4">
            <div
              className={`flex items-center md:flex-row flex-col space-x-4 border border-gray-200 rounded-xl ${
                //@ts-ignore
                getAccountInfo()?.user_profile?.profile_completion >= 80
                  ? "md:w-[60%]"
                  : "md:w-[75%]"
              } w-full h-full overflow-hidden`}
            >
              <div className="sm:w-60 w-full h-40 min-w-60 object-cover">
                <Image
                  src="/images/auth-banner-watcher.png"
                  alt="Tutorial"
                  className="w-full h-full object-cover"
                  width={1932}
                  height={80}
                />
              </div>
              <div className="pr-4 pl-0 md:py-3 py-4">
                <h2 className="text-base font-bold ">
                  Watch Tutorial on how to get started
                </h2>
                <p className="text-[#4B5563] text-[13px] mt-2 font-medium leading-4 line-clamp-3">
                  Set up your profile, manage channels, upload videos, and start
                  earning with memberships and exclusive offers — all in one
                  simple guide.
                </p>
                {/* <Button className="!h-fit mt-4 py-2 cursor-not-allowed">
                  Watch Tutorial
                </Button> */}

                <Dialog>
                  <DialogTrigger onClick={openArcadePopup}>
                    <Button className="!h-fit mt-4 py-2">Watch Tutorial</Button>
                  </DialogTrigger>
                </Dialog>
              </div>
            </div>
            {
              //@ts-ignore
              getAccountInfo()?.user_profile?.profile_completion >= 80 && (
                <div
                  className={`ml-auto h-[160px] md:w-[25%] w-full border border-gray-200 p-4 rounded-xl justify-center `}
                >
                  <h3 className="text-base font-bold mb-2">
                    Upload Minutes Used
                  </h3>
                  <div className="text-gray-700 mb-1">
                    {uploadMinuteData?.total_video_minutes}{" "}min of{" "}
                    {uploadMinuteData?.total_minutes}{" "}min used
                  </div>
                  <div className="text-gray-700 mb-1">
                    {uploadMinuteData?.total_video_minutes &&
                    uploadMinuteData?.total_minutes
                      ? (
                          (uploadMinuteData.total_video_minutes /
                            uploadMinuteData.total_minutes) *
                          100
                        ).toFixed(2) + "%"
                      : "0%"}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
                    <div
                      className="bg-red-500 h-2.5 rounded-full"
                      style={{
                        width:
                          uploadMinuteData?.total_video_minutes &&
                          uploadMinuteData?.total_minutes
                            ? (
                                (uploadMinuteData.total_video_minutes /
                                  uploadMinuteData.total_minutes) *
                                100
                              ).toFixed(2) + "%"
                            : "0%",
                      }}
                    ></div>
                  </div>
                  <div className="text-sm text-gray-700">
                    Plan limit: {uploadMinuteData?.total_minutes} min
                  </div>
                </div>
              )
            }
            <div
              className={`ml-auto ${
                profilePercentage === 100
                  ? "h-[160px] flex flex-col items-center"
                  : "h-full"
              }  md:w-[25%] w-full border border-gray-200 p-3 rounded-xl justify-center `}
            >
              <div className="flex justify-between items-start">
                <div className="mr-1">
                  <h3 className="text-base font-bold  mb-2">
                    {profilePercentage === 100
                      ? "Profile Completed"
                      : "Complete Profile"}
                  </h3>
                  <p className="text-xs text-[#64748B] font-normal  leading-4">
                    {profilePercentage === 100
                      ? "Profile Completed to access all features seamlessly."
                      : "Please complete your profile to access all features seamlessly."}
                  </p>
                  {profilePercentage === 100 && (
                    <div>
                      {" "}
                      <Badge
                        variant="secondary"
                        className="bg-[#22bb36]/30 text-[#166821] mt-4 hover:bg-success/20"
                      >
                        Completed
                      </Badge>
                    </div>
                  )}
                </div>
                <CircularProgress percentage={profilePercentage ?? 0} />
              </div>
              {profilePercentage !== 100 && (
                <Button
                  onClick={handleProfile}
                  className={`!h-full w-full mt-4 py-2 ${
                    profilePercentage === 80
                      ? "bg-[#635BFF] hover:bg-[#635BFF]"
                      : "[#D71E3A]"
                  }`}
                >
                  {profilePercentage === 80 ? (
                    <div className="flex flex-row justify-center items-center gap-2">
                      Setup Payment Account
                      <SquareArrowOutUpRight className="!w-4 !h-4" />
                    </div>
                  ) : (
                    "Complete Profile"
                  )}
                </Button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl py-3 px-3 border border-gray-200 flex md:flex-row flex-col">
            <div className="grid md:grid-cols-5 grid-cols-2 md:w-12/12 w-full">
              {[
                {
                  title: "Total Revenue",
                  value: `$${(
                    (storedUserData?.channel_revenue || 0) +
                    (storedUserData?.video_revenue || 0)
                  )?.toFixed(2)}`,
                },
                {
                  title: "Memberships Revenue",
                  value: `$${storedUserData?.channel_revenue?.toFixed(2) || 0}`,
                },
                {
                  title: "Exclusive Revenue",
                  value: `$${storedUserData?.video_revenue?.toFixed(2) || 0}`,
                },
                {
                  title: "Memberships Sold",
                  value: `${storedUserData?.subscriber_count || 0}`,
                },
                {
                  title: "Exclusive Video Sold",
                  value: `${storedUserData?.exclusive_videos_sold || 0}`,
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className={`py-2 px-3 ${
                    index < 4 ? "sm:border-r border-gray-200" : ""
                  }`}
                >
                  <h3 className="text-[#303030] text-[13px] font-medium mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[13px] font-bold">{item.value}</p>
                </div>
              ))}
            </div>

            {/* <div className="text-center p-4 md:w-3/12 w-full">
              <div className="flex justify-between items-center space-x-2">
                <div className="flex flex-col space-y-3">
                  <div key="last30days" className="flex items-center space-x-2">
                    <span className="text-xl">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="lucide lucide-calendar"
                      >
                        <path d="M8 2v4" />
                        <path d="M16 2v4" />
                        <rect width="18" height="18" x="3" y="4" rx="2" />
                        <path d="M3 10h18" />
                      </svg>
                    </span>
                    <span className="text-[#303030] text-sm font-medium">
                      Last 30 days
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  <Image
                    src="/images/vc-dashboard/analytics.png"
                    alt=""
                    height={16}
                    width={16}
                  />
                  <button className="text-primary-default text-sm font-medium underline">
                    View Analytics
                  </button>
                </div>
              </div>
            </div> */}
          </div>
        </div>

        <div className="bg-white rounded-xl md:p-6 p-3 shadow-lightShadow">
          <h1 className="text-xl font-bold mb-4 ">
            Explore <span className="text-primary-default"> On</span>Track
          </h1>
          {profilePercentage > 40 &&
            profilePercentage !== 80 &&
            storedUserData.plan_name !== "Supernova Star Plan" && (
              <div className="sm:p-5 p-4 bg-yellow-light border border-yellow-soft rounded-[8px] shadow-lightShadow">
                <div className="flex md:items-center items-end justify-between  md:flex-row flex-col gap-4">
                  <div className="flex sm:items-center items-start sm:gap-5 gap-4">
                    <div className="min-w-14 min-h-14 max-w-14 max-h-14 bg-white rounded-xl border border-yellow-muted flex items-center justify-center">
                      <Image
                        className="w-9 h-7"
                        src="/images/vc-dashboard/premium.png"
                        alt=""
                        height={7}
                        width={9}
                      />
                    </div>
                    <div>
                      <h3 className="font-semibold text-[#303030] mb-0 ">
                        {profilePercentage === 60
                          ? "You need to upgrade plan to create Channels & upload Videos"
                          : "Accessing more features need to upgrade plan."}
                      </h3>
                      <p className="text-xs text-[#666666] leading-4">
                        Premium plans can explore many more features along with
                        the above ones. Ontrack has you covered. Our pricing
                        plans are designed to fit your needs and scale with your
                        growth. Enjoy tailored support and flexible solutions as
                        your business evolves.
                      </p>
                    </div>
                  </div>

                  {
                    //@ts-ignore
                    (getAccountInfo()?.plan_name === "Protostar Creator Plan" ||
                      //@ts-ignore
                      getAccountInfo()?.plan_name === "Super Star Plan") && (
                      <Button
                        onClick={() =>
                          profilePercentage === 60
                            ? setIsDialogOpen(true)
                            : router.push("/pricing?upgrade=true")
                        }
                        className="sm:w-fit w-full"
                      >
                        {profilePercentage === 60
                          ? "View Plans"
                          : "Upgrade Plan"}
                      </Button>
                    )
                  }

                  <Dialog
                    open={isDialogOpen}
                    onOpenChange={() => setIsDialogOpen(false)}
                  >
                    <DialogContent className="max-w-6xl w-full">
                      <div className="flex flex-col md:flex-row justify-around items-center gap-0 ">
                        <Pricing
                          plans={plans}
                          handleBuy={handleBuy}
                          // handleBack={handleBack}
                          isLanding={true}
                          setLoadingFetch={setLoadingFetch}
                          loadingFetch={loadingFetch}
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6 mt-8">
            {profilePercentage === 100
              ? featuresFInal.map((feature, index) => (
                  <FeatureCard
                    key={index}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                    buttonText={feature.buttonText}
                    onClick={()=>onNavLink(feature.name)}
                  />
                ))
              : features.map((feature, index) => (
                  <FeatureCard
                    key={index}
                    icon={feature.icon}
                    title={feature.title}
                    description={feature.description}
                    buttonText={feature.buttonText}
                    onClick={() => onNavLink(feature.name)}
                  />
                ))}
          </div>
        </div>
        <SubscribeOta
          onSubscribeOta={showSubscriptionModal}
          onOpenChange={() => {
            router.push("/profile");
            setShowSubScriptionModal(false);
          }}
          onClose={() => setShowSubScriptionModal(false)}
        />
        <SetupStripeModal
          onSubscribeOta={showStripeModal}
          onOpenChange={() => setShowStripeModal(false)}
        />
        <UpdatePaymentMethodPopup
          open={showPaymentMethodPopup}
          onOpenChange={(open) => setShowPaymentMethodPopup(open)}
          profileCompletion={profilePercentage}
          hasPaymentMethod={!!cardInfo?.card?.last4}
        />
        <Dialog open={overview} onOpenChange={() => setOverView(false)}>
          <DialogContent className="max-w-3xl p-0 overflow-hidden">
            <video
              src="/video/overview.mp4"
              controls
              autoPlay
              className="w-full h-full max-h-[80vh] rounded-xl"
            />
          </DialogContent>
        </Dialog>
      </section>
    </div>
  );
};

export default VideoCreatorDashboard;
