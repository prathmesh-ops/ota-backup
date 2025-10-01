import React, { useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import HeroSection from "@/components/homepage/HomeBanner";
import { withPublic } from "@/utils/routeProtect";
import VideoCard from "@/components/cards-layout/VideoCard";
import ChannelCard from "@/components/cards-layout/ChannelCard";
import ProfileCard from "@/components/cards-layout/ProfileCard";
import {
  Dribbble,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Twitter,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useCategories } from "@/customHooks/useCategory";
import useVideoData from "@/customHooks/useAccessTypeVideos";
import usePopularChannels from "@/customHooks/usePopularChannels";
import { useGlobal } from "@/context/gloabl-context";
import useCreatorList from "@/customHooks/useCreator";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import router from "next/router";
import Loader from "@/components/common/Loader";
import VideoCardLoader from "@/components/skelton_loader/VideoCardLoader";
import ChannelCardLoader from "@/components/skelton_loader/ChannelCardLoader";
import ProfileCardLoader from "@/components/skelton_loader/ProfileCardLoader";
import CountUp from "react-countup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import Head from "next/head";
import NodataImage from "@/components/common/NodataImage";
import { MembershipModal } from "@/components/channel/BuyMembership";
import Api from "@/services/ApiServices";
import { ChannelSubScription } from "@/components/channel/ChannelSubscription";
import ScrollToTop from "./scrollTop";

const SlickSlider = Slider as unknown as React.ComponentType<any>;

interface IndexProps {
  handleOpenModal?: (component: React.ReactNode) => void;
  handleCloseModal?: () => void;
}

const App = ({ handleOpenModal, handleCloseModal }: IndexProps = {}) => {
  const [exclusivePage, setExclusivePage] = useState(1);
  const [freePage, setFreePage] = useState(1);
  const [otherPage, setOtherPage] = useState(1);
  const limit = 10;
  const { setSearchTitle } = useGlobal();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { account_type } = useGlobal();
  const [channelId, setChannelId] = useState<any>(null);
  const [callbackUrl, setCallbackUrl] = useState<any>(null);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const userData =
  typeof window !== "undefined" && localStorage.getItem("userInfo")
    ? JSON.parse(localStorage.getItem("userInfo") || "")
    : "";
  const {
    videos: exclusiveVideos,
    loading: loadingExclusive,
    error: errorExclusive,
    total: totalExclusive,
  } = useAccessTypeVideos({
    access_type: "exclusive",
    page: exclusivePage,
    limit,
  });

  const {
    videos: freeVideos,
    loading: loadingFree,
    error: errorFree,
    total: totalFree,
  } = useAccessTypeVideos({ access_type: "free", page: freePage, limit });

  const {
    videos: membershipVideos,
    loading: loadingOther,
    error: errorOther,
    total: totalOther,
  } = useAccessTypeVideos({
    access_type: "membership",
    page: otherPage,
    limit,
  });

  const {
    creators,
    loading: loadingCreators,
    error: errorCreators,
    page,
    limit: creatorLimit,
    search,
    updateSearch,
    setLimit,
  } = useCreatorList();

  const {
    channels: popularChannels,
    loading: popularChannelsLoading,
    error: popularChannelsError,
  } = usePopularChannels({
    page: 1,
    limit: 10,
    search_key: "",
    privacy_type: "",
  });

  const heroSettings = {
    dots: true,
    infinite: false,
    speed: 500,
    slidesToShow: 1.5,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 3000,
    arrows: true,
    centerMode: false,
    centerPadding: "0px",
    prevArrow: (
      <div className="custom-slick-prev">
        <span className="slick-prev-icon rotate-180">
          <svg
            className="w-5 h-5"
            width="12"
            height="20"
            viewBox="0 0 12 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.625 1.25L10.375 10L1.625 18.75"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    ),
    nextArrow: (
      <div className="custom-slick-next">
        <span className="slick-prev-icon">
          <svg
            className="w-5 h-5"
            width="12"
            height="20"
            viewBox="0 0 12 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.625 1.25L10.375 10L1.625 18.75"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    ),
    responsive: [
      {
        breakpoint: 991,
        settings: {
          slidesToShow: 1,
        },
      },
    ],
  };

  const cardSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 5.1,
    slidesToScroll: 1,
    arrows: true,
    prevArrow: (
      <div className="custom-slick-prev">
        <span className="slick-prev-icon rotate-180">
          <svg
            className="w-5 h-5"
            width="12"
            height="20"
            viewBox="0 0 12 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.625 1.25L10.375 10L1.625 18.75"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    ),
    nextArrow: (
      <div className="custom-slick-next">
        <span className="slick-prev-icon">
          <svg
            className="w-5 h-5"
            width="12"
            height="20"
            viewBox="0 0 12 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1.625 1.25L10.375 10L1.625 18.75"
              stroke="black"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>
    ),
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 1.3,
        },
      },
    ],
  };

  const heroData = {
    heading: "Learn everything about Commercial Real Estate",
    buttonText: "Watch Video",
    profile: {
      name: "Thomas Hope",
      role: "Real Estate Expert",
      avatarUrl: "/images/public-home/banner1.png",
      avatarFallback: "TH",
    },
    duration: "7 min",
    imageUrl: "/images/public-home/banner1.png",
  };

  const handleViewAll = (type: any) => {
    let heading = "";
    let category = "";
    let accessType = "";

    switch (type) {
      case "Free Videos":
        heading = "Free Videos";
        category = "videos";
        accessType = "free";
        break;
      case "Exclusive Videos":
        heading = "Exclusive Videos";
        category = "videos";
        accessType = "exclusive";
        break;
      case "Membership Videos":
        heading = "Membership Videos";
        category = "videos";
        accessType = "membership";
        break;
      case "Popular Channels":
        heading = "Popular Channels";
        category = "channels";
        break;
      case "Popular Creators":
        heading = "Popular Creators";
        category = "profiles";
        break;
      default:
        break;
    }
    const searchTitle = { heading, category, accessType };

    setSearchTitle({ heading, category, accessType });
    localStorage.setItem("searchTitle", JSON.stringify(searchTitle));

    router.push("/view_more");
  };

  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);
  const onConfirm = async () => {
    await router.push(
      {
        pathname: `/channel/${channelId.channel_id}`,
        query: {
          channel_id: channelId.channel_id,
          channel_name: channelId.channel_name,
        },
      },
      `/channel/${channelId.channel_id}`,
      { shallow: true }
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      {
        root: null,
        threshold: 0.3,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.unobserve(sectionRef.current);
      }
    };
  }, []);

  const rowVideoClick = (video: any) => {
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };
    if (video?.privacy_type !== "public" && account_type === "" && !userData) {
      setShowAuthModal(true);
      setCallbackUrl(`/video/${video.id}`);
    } else {
      router.push(
        {
          pathname: `/video/${video.id}`,
          query: queryParams,
        },
        `/video/${video.id}`,
        { shallow: true }
      );
    }
  };
  const rowVideoClickMembership = (video: any) => {
    setChannelId(video);
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };

    if (video?.privacy_type !== "public" && account_type === "" && !userData) {
      setCallbackUrl(`/video/${video.id}`);
      setShowAuthModal(true);
    } else if (account_type !== "" && !video?.is_Channel_purchased && !userData) {
      setIsDialogOpenMembership(!isDialogOpenMembership);
    } else {
      router.push(
        {
          pathname: `/video/${video.id}`,
          query: queryParams,
        },
        `/video/${video.id}`,
        { shallow: true }
      );
    }
  };
  const rowChannelClick = (video: any) => {
    if (video?.privacy_type !== "public" && account_type === ""&& !userData) {
      setShowAuthModal(true);
      setCallbackUrl(`/channel/${video.channel_id}`);
    } else {
      router.push(
        {
          pathname: `/channel/${video.channel_id}`,
          query: {
            channel_id: video.channel_id,
            channel_name: video.channel_name,
          },
        },
        `/channel/${video.channel_id}`,
        { shallow: true }
      );
    }
  };

  const rowCreatorClick = (e: React.MouseEvent, video: any) => {
    e.stopPropagation();
    router.push(
      {
        pathname: `/creator/${video.video_creator_id}`,
        query: {
          creator_id: video.video_creator_id,
          creator_name: video.creator_name,
        },
      },
      `/creator/${video.video_creator_id}`,
      { shallow: true }
    );
  };
  useEffect(() => {
    window.onload = () => window.scrollTo(0, 0);
  }, []);
  document.documentElement.scrollTop = 0;
  document.body.scrollTop = 0;
  return (
    <>
      <ScrollToTop />
      <div className="bg-[url('/images/onboarding-bg.png')] text-white relative !overflow-x-hidden">
        {/* Hero Section */}

        <Head>
          <meta name="twitter:card" content="summary" />
          <meta name="twitter:site" content="@nytimesbits" />
          <meta name="twitter:creator" content="@nickbilton" />
          <meta name="twitter:image" content="https://images.com/image.jpg" />
        </Head>
        <section className="relative py-5 pl-4 max-w-[1970px] mx-auto">
          <div className="relative slider-container py-2">
            <SlickSlider {...heroSettings} className="relative">
              <HeroSection {...heroData} />
              <HeroSection {...heroData} />
              <HeroSection {...heroData} />
              <HeroSection {...heroData} />
              <HeroSection {...heroData} />
            </SlickSlider>
          </div>
        </section>

        <section className="pb-6 2xl:pl-8 xl:pl-8 pl-4 max-w-[1970px] mx-auto">
          <div className="max-w-full">
            <h2 className="text-xl text-white font-medium pr-5 md:mb-3">
              Promoted Videos
            </h2>

            <div className="relative slider-container py-2">
              {loadingFree ? (
                <div className="flex gap-x-2">
                  {Array.from({ length: 10 }, (_, index) => (
                    <div key={index} className="w-[350px]">
                      <VideoCardLoader height="303px" width="340px" />
                    </div>
                  ))}
                </div>
              ) : errorFree ? (
                <p>Error loading free videos</p>
              ) : freeVideos.length === 0 ? (
                <NodataImage message="No Promoted videos found" />
              ) : (
                <SlickSlider {...cardSliderSettings}>
                  {freeVideos.map((data, index) => (
                    <div key={index} style={{ width: "350px" }}>
                      <VideoCard
                        index={index}
                        video={data}
                        setShowAuthModalVideo={setShowAuthModal}
                        onRowVideoClick={() => rowVideoClick(data)}
                        onRowChannelClick={() => rowChannelClick(data)}
                        onRowCreatorClick={(e) => rowCreatorClick(e, data)}
                      />
                    </div>
                  ))}
                </SlickSlider>
              )}
            </div>
          </div>
        </section>

        {/* Free Videos Section */}
        <section className="py-6 2xl:pl-8 xl:pl-8 pl-4 bg-[#f3f4f6] max-w-[1970px] mx-auto">
          <div className="max-w-full">
            <div className="flex justify-between items-center md:pr-6 pr-0">
              <h2 className="text-[24px] text-black font-semibold pr-5 ">
                Free Videos
              </h2>

              {freeVideos.length > 8 && (
                <p
                  className="text-primary-default text-sm font-bold pr-6 cursor-pointer hover:underline"
                  onClick={() => handleViewAll("Free Videos")}
                >
                  View All
                </p>
              )}
            </div>
            <div className="relative slider-container py-2">
              {loadingFree ? (
                <div className="flex gap-x-2">
                  {Array.from({ length: 10 }, (_, index) => (
                    <div key={index} className="w-[350px]">
                      <VideoCardLoader height="303px" width="340px" />
                    </div>
                  ))}
                </div>
              ) : errorFree ? (
                <p>Error loading free videos</p>
              ) : freeVideos.length === 0 ? (
                <NodataImage message="No free videos found" />
              ) : (
                <SlickSlider {...cardSliderSettings}>
                  {freeVideos.map((video, index) => (
                    <div key={index} style={{ width: "350px" }}>
                      <VideoCard
                        index={index}
                        video={video}
                        setShowAuthModalVideo={setShowAuthModal}
                        onRowVideoClick={() => rowVideoClick(video)}
                        onRowChannelClick={() => rowChannelClick(video)}
                        onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                      />
                    </div>
                  ))}
                </SlickSlider>
              )}
            </div>
          </div>
        </section>

        {/* Exclusive Videos Section */}
        <section className="pb-6 2xl:pl-8 xl:pl-8 pl-4 bg-[#f3f4f6] max-w-[1970px] mx-auto">
          <div className="max-w-full">
            <div className="flex justify-between items-center md:pr-6 pr-0">
              <h2 className="text-[24px] text-black font-semibold pr-5 ">
                Exclusive Videos
              </h2>
              {exclusiveVideos.length > 8 && (
                <p
                  className="text-primary-default text-sm font-bold pr-6 cursor-pointer hover:underline"
                  onClick={() => handleViewAll("Exclusive Videos")}
                >
                  View All
                </p>
              )}
            </div>
            <div className="relative slider-container py-2">
              {loadingExclusive ? (
                <div className="flex gap-x-2">
                  {Array.from({ length: 10 }, (_, index) => (
                    <div key={index} className="w-[350px]">
                      <VideoCardLoader height="303px" width="340px" />
                    </div>
                  ))}
                </div>
              ) : errorExclusive ? (
                <p>Error loading exclusive videos</p>
              ) : exclusiveVideos.length === 0 ? (
                <NodataImage message="No exclusive videos found" />
              ) : (
                <SlickSlider {...cardSliderSettings}>
                  {exclusiveVideos.map((video, index) => (
                    <div key={index} style={{ width: "350px" }}>
                      <VideoCard
                        index={index}
                        video={video}
                        setShowAuthModalVideo={setShowAuthModal}
                        onRowVideoClick={() => rowVideoClick(video)}
                        onRowChannelClick={() => rowChannelClick(video)}
                        onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                        isPrice={true}
                      />
                    </div>
                  ))}
                </SlickSlider>
              )}
            </div>
          </div>
        </section>

        {/* Other Videos Section */}
        <section className="pb-6 2xl:pl-8 xl:pl-8 pl-4 bg-[#f3f4f6] text-black flex flex-col gap-y-4 max-w-[1970px] mx-auto">
          <div className="max-w-full">
            <div className="flex justify-between items-center md:pr-6 pr-0">
              <h2 className="text-[24px] text-black font-semibold pr-5 ">
                Included in Membership
              </h2>
              {membershipVideos.length > 8 && (
                <p
                  className="text-primary-default text-sm font-bold pr-6 cursor-pointer hover:underline"
                  onClick={() => handleViewAll("Membership Videos")}
                >
                  View All
                </p>
              )}
            </div>
            <div className="relative slider-container py-2">
              {loadingOther ? (
                <div className="flex gap-x-2">
                  {Array.from({ length: 10 }, (_, index) => (
                    <div key={index} className="w-[350px]">
                      <VideoCardLoader height="303px" width="340px" />
                    </div>
                  ))}
                </div>
              ) : errorOther ? (
                <p>Error loading membership videos</p>
              ) : membershipVideos.length === 0 ? (
                <NodataImage message="No Included membership videos found" />
              ) : (
                <SlickSlider {...cardSliderSettings}>
                  {membershipVideos.map((video, index) => (
                    <div key={index} style={{ width: "350px" }}>
                      <VideoCard
                        index={index}
                        video={video}
                        setShowAuthModalVideo={setShowAuthModal}
                        onRowVideoClick={() => rowVideoClickMembership(video)}
                        onRowChannelClick={() => rowChannelClick(video)}
                        onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                      />
                    </div>
                  ))}
                </SlickSlider>
              )}
            </div>
          </div>
        </section>

        <section className="pb-6 2xl:pl-8 xl:pl-8 pl-4 bg-[#f3f4f6] text-black flex flex-col gap-y-6 max-w-[1970px] mx-auto">
          <div className="max-w-full">
            <div className="flex justify-between items-center md:pr-6 pr-0">
              <h2 className="text-[24px] text-black font-semibold pr-5 ">
                Popular Channels
              </h2>
              {popularChannels.length > 8 && (
                <p
                  className="text-primary-default text-sm font-bold pr-6 cursor-pointer hover:underline"
                  onClick={() => handleViewAll("Popular Channels")}
                >
                  View All
                </p>
              )}
            </div>
            {popularChannelsLoading ? (
              <div className="flex gap-x-2">
                {Array.from({ length: 10 }, (_, index) => (
                  <div key={index} className="w-[350px]">
                    <ChannelCardLoader height="303px" width="330px" />
                  </div>
                ))}
              </div>
            ) : popularChannelsError ? (
              <p>Error loading popular channels</p>
            ) : popularChannels.length === 0 ? (
              <NodataImage message="No popular channels found" />
            ) : (
              <div className="slider-container py-2 ">
                <SlickSlider {...cardSliderSettings}>
                  {popularChannels?.map((channel, index) => (
                    <div key={index} style={{ width: "350px" }}>
                      <ChannelCard channel={channel} />
                    </div>
                  ))}
                </SlickSlider>
              </div>
            )}
          </div>
          <div className="max-w-full">
            <div className="flex justify-between items-center md:pr-6 pr-0">
              <h2 className="text-[24px] text-black font-semibold pr-5 ">
                Popular Creators
              </h2>
              {creators.length > 8 && (
                <p
                  className="text-primary-default text-sm font-bold pr-6 cursor-pointer hover:underline"
                  onClick={() => handleViewAll("Popular Creators")}
                >
                  View All
                </p>
              )}
            </div>
            {loadingCreators ? (
              <div className="flex gap-x-2">
                {Array.from({ length: 10 }, (_, index) => (
                  <div key={index}>
                    <ProfileCardLoader height="303px" width="320px" />
                  </div>
                ))}
              </div>
            ) : errorCreators ? (
              <p>Error loading popular creators</p>
            ) : creators.length === 0 ? (
              <NodataImage message="No popular creators found" />
            ) : (
              <div className="slider-container py-2">
                <SlickSlider {...cardSliderSettings}>
                  {creators.map((data, index) => (
                    <div key={index} style={{ width: "279px" }}>
                      <ProfileCard profile={data} />
                    </div>
                  ))}
                </SlickSlider>
              </div>
            )}
          </div>
        </section>

        <section
          ref={sectionRef}
          className="max-w-full py-14 bg-black relative overflow-hidden "
        >
          <div className="mx-auto px-4 py-3 relative z-20">
            <div className="text-center mb-12">
              <h1 className="text-xl md:text-4xl text-white font-bold mb-4">
                Trusted by Real Estate Enthusiasts Across the Globe
              </h1>
              <p className="text-[#808191] text-xl font-normal mx-auto">
                Helping buyers, sellers, and investors achieve their goals with
                unparalleled tools, insights, and support.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto text-center">
              <div className="p-6">
                {isVisible && (
                  <CountUp
                    className="text-5xl font-extrabold text-white"
                    start={0}
                    end={100}
                    duration={2.5}
                    suffix="% "
                  />
                )}
                <p className="text-[#808191] text-lg font-medium mt-2">
                  Satisfaction Guaranteed.
                </p>
              </div>

              <div className="p-6">
                {isVisible && (
                  <CountUp
                    className="text-5xl font-extrabold mb-2 text-white"
                    start={0}
                    end={24}
                    duration={2.5}
                    suffix="/7 "
                  />
                )}
                <p className="text-[#808191] text-lg font-medium mt-2">Support</p>
              </div>

              <div className="p-6">
                {isVisible && (
                  <div className="">
                    <CountUp
                      className="text-5xl font-extrabold text-white"
                      start={0}
                      end={100000}
                      duration={2.5}
                      separator=","
                      suffix="+ "
                    />
                    <span></span>
                  </div>
                )}
                <p className="text-[#808191] text-lg font-medium mt-2">
                  Happy Clients
                </p>
              </div>
            </div>
          </div>
          <div className="home-banner-bg-left"></div>
          <div className="home-banner-bg-right"></div>
        </section>
        <div className="w-full bg-[#f3f4f6] ">
          <section className="py-7 max-w-[1970px] mx-auto">
            <div className="bg-[#480000] 2 max-w-[88%] min-[1600px]:max-w-[1350px] mx-auto p-4">
              <div className="flex items-center md:flex-row flex-col text-white rounded-lg max-w-7xl mx-auto h-full  ">
                <div className="max-w-96 lg:min-w-96 md:min-w-72 w-full md:h-[368px] h-[280px] md:mr-12 md:mb-0 mb-8">
                  <Image
                    src="/images/public-home/testimonial-img.png"
                    alt="Testimonial"
                    className="w-full h-full object-cover rounded-lg"
                    width={384}
                    height={368}
                  />
                </div>
                <div className="flex flex-col gap-y-9">
                  <div>
                    <Image
                      src="/images/videowatcher/Icon.png"
                      alt="Comma"
                      className="rounded-lg"
                      width={50}
                      height={50}
                    />
                  </div>
                  <p className="sm:text-2xl text-lg text-white font-medium w-11/12">
                    The platform’s walkthrough videos gave me a clear idea of
                    each property before visiting, saving me countless hours of
                    unnecessary travel. The detailed visuals and interactive
                    features made it feel like I was exploring the homes in
                    person. It’s a game-changer for anyone looking to find their
                    dream home efficiently!
                  </p>
                  <p className="font-medium text-base">
                    Judith Black
                    <br />
                    CEO at PureInsights
                  </p>
                </div>
              </div>
            </div>
          </section>
        </div>
        {/* Footer */}
        <footer className="bg-[#252525] text-gray-300 py-12 px-4">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_2fr] gap-8 mb-8">
              <div>
                <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                  SOLUTIONS
                </h3>
                <ul className="space-y-4 text-text_gray">
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Home
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Marketplace
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Find Trainer
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      For Creators
                    </a>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                  COMPANY
                </h3>
                <ul className="space-y-4 text-text_gray">
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      About
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Blog
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Jobs
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Press
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Partners
                    </a>
                  </li>
                  <li>
                    <Link
                      href="/admin/login"
                      className="hover:text-red-500 transition-colors text-base font-normal cursor-pointer"
                    >
                      Admin
                    </Link>
                  </li>
                </ul>
              </div>

              <div>
                <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                  LEGAL
                </h3>
                <ul className="space-y-4 text-text_gray">
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Claim
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Privacy
                    </a>
                  </li>
                  <li>
                    <a
                      href="#"
                      className="hover:text-white transition-colors text-base font-normal cursor-not-allowed"
                    >
                      Terms
                    </a>
                  </li>
                </ul>
              </div>

              {/* Newsletter Column */}
              <div className="">
                <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                  SUBSCRIBE TO OUR NEWSLETTER
                </h3>
                <p className="mb-4 text-base text-text_gray">
                  The latest news, articles, and resources, sent to your inbox
                  weekly.
                </p>
                <div className="flex gap-x-3">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    className="bg-white border-gray-600 text-black placeholder:text-gray-600"
                  />
                  <Button
                    type="submit"
                    className="bg-[#ea384c] hover:bg-[#d62d3f] text-white h-11 rounded-lg"
                  >
                    Subscribe
                  </Button>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center">
              <p className="text-base font-normal mb-4 md:mb-0 text-text_lightGray">
                © 2025 OnTrackAgent. All rights reserved.
              </p>
              <div className="flex space-x-4">
                <a
                  href="https://www.facebook.com/ontrackagent"
                  className="hover:text-white transition-colors text-base font-normal"
                  target="_blank"
                >
                  <Facebook size={20} />
                </a>
                <a
                  href="https://www.instagram.com/ontrack_agent/"
                  className="hover:text-white transition-colors text-base font-normal"
                  target="_blank"
                >
                  <Instagram size={20} />
                </a>
                <a
                  href="https://x.com/ontrack_agent_"
                  className="hover:text-white transition-colors text-base font-normal"
                  target="_blank"
                >
                  <Twitter size={20} />
                </a>
                {/* <a
                href="#"
                className="hover:text-white transition-colors text-base font-normal"
              >
                <Github size={20} />
              </a> */}
                <a
                  href="https://www.linkedin.com/company/ontrackagent"
                  className="hover:text-white transition-colors text-base font-normal"
                  target="_blank"
                >
                  <Linkedin size={20} />
                </a>
              </div>
            </div>
          </div>
        </footer>
        <ConfirmationPopup
          open={showAuthModal}
          onOpenChange={() => {
            setShowAuthModal(false);
          }}
          setShowModal={setShowModal}
          setType={setType}
          callbackUrl={callbackUrl}
        />
        <ChannelSubScription
          openBuyMembership={isDialogOpenMembership}
          onOpenChange={() => {
            setIsDialogOpenMembership(!isDialogOpenMembership);
          }}
          onConfirm={onConfirm}
        />
      </div>

      <LoginAsPopup
        closeIcon={() => setShowModal(false)}
        method={type}
        callbackUrl={callbackUrl}
        open={showModal}
      />
    </>
  );
};

export default withPublic(App);
