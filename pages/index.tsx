// @ts-nocheck
/* eslint-disable */
import { withPublic } from "@/utils/routeProtect";
import React, { useEffect, useRef, useState } from "react";
import Slider from "react-slick";
import type { Settings } from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import CountUp from "react-countup";
import { Button } from "@/components/ui/button";
import VideoCard from "@/components/cards-layout/VideoCard";
import ChannelCard from "@/components/cards-layout/ChannelCard";
import ProfileCard from "@/components/cards-layout/ProfileCard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useRouter } from "next/router";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import { ChannelSubScription } from "@/components/channel/ChannelSubscription";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { useGlobal } from "@/context/gloabl-context";
import usePopularChannels from "@/customHooks/usePopularChannels";
import useCreatorList from "@/customHooks/useCreator";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import Footer from "@/components/common/Footer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import ReactPlayer from "react-player";
import VideoCardLoader from "@/components/skelton_loader/VideoCardLoader";
import NodataImage from "@/components/common/NodataImage";
import ChannelCardLoader from "@/components/skelton_loader/ChannelCardLoader";
import ProfileCardLoader from "@/components/skelton_loader/ProfileCardLoader";
import usePromotedVideos from "@/customHooks/usePromotedVideos";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Image from "next/image";
import { formatText, slugify } from "@/utils/text_utils";

const SlickSlider = Slider as unknown as React.ComponentType<any>;

const App = () => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState<any>(null);
  const router = useRouter();
  const { account_type } = useGlobal();
  const [channelId, setChannelId] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [accessType, setAccessType] = useState("free");
  const { setSearchTitle } = useGlobal();
  const [exclusivePage, setExclusivePage] = useState(1);
  const [freePage, setFreePage] = useState(1);
  const [promotedPage, setPromotedPage] = useState(1);
  const [otherPage, setOtherPage] = useState(1);
  const limit = 10;
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [mounted, setMounted] = useState(false);
  const videoRef1 = useRef(null);
  const [isPlaying1, setIsPlaying1] = useState(false);

  const togglePlay2 = () => {
    if (videoRef1.current) {
      if (isPlaying1) {
        videoRef1.current.pause();
      } else {
        videoRef1.current.play();
      }
      setIsPlaying1(!isPlaying1);
    }
  };

  useEffect(() => {
    setMounted(true);
  }, []);
  const togglePlay = (e) => {
    e.stopPropagation(); // Prevents event bubbling issues
    if (!videoRef.current) return;

    if (videoRef.current.paused) {
      videoRef.current.play().then(() => setIsPlaying(true)); // Ensure state updates correctly
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const rowVideoClick = (video: any) => {
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };

    router.push(
      {
        pathname: `/video/${slugify(video.title, video.id)}`,
        query: queryParams,
      },
      `/video/${slugify(video.title, video.id)}`,
      { shallow: true }
    );
  };
  const rowVideoClickMembership = (video: any) => {
    setChannelId(video);
    const currentPath = router.asPath;
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };

    if (
      account_type === "" ||
      (video?.privacy_type !== "public" && account_type === "")
    ) {
      setShowAuthModal(true);
      setCallbackUrl(`/video/${slugify(video.title, video.id)}`);
    } else if (account_type !== "" && !video?.is_Channel_purchased) {
      setIsDialogOpenMembership(!isDialogOpenMembership);
    } else {
      router.push(
        {
          pathname: `/video/${slugify(video.title, video.id)}`,
          query: queryParams,
        },
        `/video/${slugify(video.title, video.id)}`,
        { shallow: true }
      );
    }
  };
  const rowChannelClick = (video: any) => {
    if (video?.privacy_type !== "public" && account_type === "") {
      setShowAuthModal(true);
      setCallbackUrl(
        `/channel/${slugify(video.channel_name, video.channel_id)}`
      );
    } else {
      router.push(
        {
          pathname: `/channel/${slugify(video.channel_name, video.channel_id)}`,
          query: {
            channel_id: video.channel_id,
            channel_name: video.channel_name,
          },
        },
        `/channel/${slugify(video.channel_name, video.channel_id)}`,
        { shallow: true }
      );
    }
  };

  const rowCreatorClick = (e: React.MouseEvent, video: any) => {
    e.stopPropagation();
    router.push(
      {
        pathname: `/creator/${slugify(
          video.creator_name,
          video.video_creator_id
        )}`,
        query: {
          creator_id: video.video_creator_id,
          creator_name: video.creator_name,
        },
      },
      `/creator/${slugify(video.creator_name, video.video_creator_id)}`,
      { shallow: true }
    );
  };
  const onConfirm = async () => {
    await router.push(
      {
        pathname: `/channel/${slugify(
          channelId.channel_name,
          channelId.channel_id
        )}`,
        query: {
          channel_id: channelId.channel_id,
          channel_name: channelId.channel_name,
        },
      },
      `/channel/${slugify(channelId.channel_name, channelId.channel_id)}`,
      { shallow: true }
    );
    setIsDialogOpenMembership(!isDialogOpenMembership);
  };

  const {
    channels,
    loading: channelLoading,
    total: channelTotal,
    fetchMore: fetchMoreChannels,
    hasMore: channelHasMore,
  } = usePopularChannels({
    page,
  });
  const {
    videos,
    loading: videoLoading,
    total: videoTotal,
    fetchMore: fetchMoreVideos,
    hasMore: videoHasMore,
    refetch: videoRefetch,
  } = useAccessTypeVideos({
    access_type: accessType === "promoted-videos" ? "free" : accessType,
    page,
  });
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
    videos: freeVideos,
    loading: loadingFree,
    error: errorFree,
    total: totalFree,
  } = useAccessTypeVideos({ access_type: "free", page: freePage, limit });
  const { promotedVideos, prmotedLoading, prmotedError, totalPromoted } =
    usePromotedVideos({ page: promotedPage, limit });
  useEffect(() => {
    videoRefetch();
  }, [accessType]);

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
  const {
    creators,
    loading: loadingCreators,
    error: errorCreators,
    limit: creatorLimit,
    search,
    updateSearch,
    setLimit,
  } = useCreatorList({ is_video_uploaded: true });
  const cardSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 5,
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
        breakpoint: 1440,
        settings: {
          slidesToShow: 4,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 4,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 3,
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

  const ProfileCardcardSliderSettings = {
    dots: false,
    infinite: false,
    speed: 500,
    slidesToShow: 5,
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
        breakpoint: 1600,
        settings: {
          slidesToShow: 4,
        },
      },
      {
        breakpoint: 1440,
        settings: {
          slidesToShow: 3,
        },
      },
      {
        breakpoint: 1280,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
        },
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
        },
      },
      {
        breakpoint: 480,
        settings: {
          slidesToShow: 0.8,
        },
      },
    ],
  };

  const settings: Settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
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
  };
  const sliderSettings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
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
  };

  const testimonials = [
    {
      id: 1,
      quote:
        "Very informative! This video provides a brief but thorough explanation of AI and how it can be used to help real estate agents. The message also provides examples of how AI could potentially be harmful to agents and their clients and strategies on how to use it safely.",
      name: "Priscilla Staley",
      image:
        "https://images.unsplash.com/photo-1739531722390-04a6942231e2?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Replace with actual image URL
    },
    {
      id: 2,
      quote:
        "This immersive training is a gift that gets more beautiful and valueable the deeper you dig into it. Thank you for inviting all of us to come on the journey.",
      name: "Toddy Shively",
      image:
        "https://images.unsplash.com/photo-1739531722390-04a6942231e2?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Replace with actual image URL
    },
    {
      id: 3,
      quote:
        "Such an amazing experience. I'm a long time entrepeneur, but new to real estate. It was easy for me to follow thelead of my principle broker who has build an amazing business over the last 20 years. This course gave me ideas and the confidence to execture my plan and vision. Excited for the future! ",
      name: "Angie Machado",
      image:
        "https://images.unsplash.com/photo-1739531722390-04a6942231e2?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Replace with actual image URL
    },
    {
      id: 4,
      quote:
        "Super good booster shot of empowerment. I am so grateful for this class. Everyone involved made a winning decision. ",
      name: "Michael Berman",
      image:
        "https://images.unsplash.com/photo-1739531722390-04a6942231e2?q=80&w=2071&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D", // Replace with actual image URL
    },
  ];

  const sectionRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);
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

  const sliderConfig = {
    dots: true,
    infinite: true,
    speed: 1000,
    slidesToShow: 1,
    slidesToScroll: 1,
    autoplay: true,
    autoplaySpeed: 5000,
    arrows: false,
  };
  const handleClick = (accountType: string) => {
    localStorage.clear();
    // setAccountType(accountType);
    localStorage.setItem("acccount_type", accountType);

    const redirectPath = `/auth/signup?acc_type=${accountType}&callbackUrl=${encodeURIComponent(
      callbackUrl || router.asPath
    )}`;

    router.push(redirectPath);
  };
  const handleViewAll = (type: any) => {
    let heading = "";
    let category = "";
    let accessType = "";

    switch (type) {
      case "Exclusive Videos":
        heading = "Exclusive Videos";
        category = "videos";
        accessType = "exclusive";
        break;

      case "Free Videos":
        heading = "Free Videos";
        category = "videos";
        accessType = "free";
        break;
      case "Promoted Videos":
        heading = "Highlighted Videos";
        category = "promoted-videos";
        accessType = "Promoted";
        break;
      case "Membership Videos":
        heading = "Included In Membership Videos";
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
  useEffect(() => {
    if (videoRef.current) {
      const playPromise = videoRef.current.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {});
      }
    }
  }, []);
  if (!mounted) return null;

  return (
    <>
      <section className="bg-[#161611] text-white 2xl:p-10 p-4 pb-10">
        {/* Left Content */}
        <div className="max-w-[1700px] mx-auto flex flex-col-reverse md:flex-row items-center justify-between md:gap-16 gap-6">
          <div className="md:w-2/5">
            <div className="w-full sm:ml-[45px] space-y-4">
              <p className="text-red-500 font-semibold uppercase sm:text-lg text-base mb-2">
                Learn. Stream. Succeed.
              </p>
              <h1 className="text-[28px] md:text-[42px] font-semibold !leading-tight w-[90%] !mt-0">
                On-Demand Education Platform For Real Estate Professionals
              </h1>
              <p className="text-white text-[17px] font-normal w-[75%]">
                Stream on demand, high quality training content from the
                industry's leading coaches.
              </p>
              {!account_type && (
                <div className="flex !mt-6 space-x-7">
                  <Button
                    onClick={() => handleClick(ACCOUNT_TYPE?.WATCHER)}
                    type="submit"
                    className="bg-[#ea384c] hover:bg-[#d62d3f] text-white h-10 rounded-lg"
                  >
                    Start Here
                  </Button>
                  <div className="flex flex-col items-center">
                    <button
                      onClick={() => handleClick(ACCOUNT_TYPE?.CREATOR)}
                      className="bg-transparent border border-1 border-gray-700 text-white px-5 py-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 transition"
                    >
                      Join the Network
                    </button>
                    <p className="text-xs text-gray-500 mt-2">
                      For Trainers/Creators
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Content - Slider */}
          <div className="md:w-3/5 mt-6 md:mt-0">
            {/* <Slider {...settings}  */}
            <div className="w-full rounded-lg overflow-hidden">
              <div className="relative w-full 2xl:h-[500px] md:h-[400px] h-[350px] ">
                <video
                  src="/video/slide4.mp4"
                  className="rounded-3xl w-full 2xl:h-[500px] sm:h-[400px] h-[350px] object-cover"
                  autoPlay
                  muted
                  playsInline
                  loop
                  controls
                  controlsList="nodownload"
                  disablePictureInPicture
                  onContextMenu={(e) => e.preventDefault()}
                />
              </div>
              {/* <div className="relative cursor-pointer group">
                {!isPlaying1 ? (
                  <div className="relative w-full h-full">
                    <img
                      src="/images/public-home/bannerImage.jpeg
          "
                      alt="Video Thumbnail"
                      className="w-full 2xl:h-[500px] h-[400px] object-cover rounded-3xl"
                    />
                    <button
                      onClick={() => setIsPlaying1(true)}
                      className={`absolute top-1/2 left-1/2 transform
                        -translate-x-1/2 -translate-y-1/2 bg-white p-3 rounded-full shadow-lg
                        transition-opacity duration-300 ease-in-out
                        ${
                          isPlaying1
                            ? "opacity-0 group-hover:opacity-50"
                            : "opacity-100"
                        }`}
                    >
                      {isPlaying1 ? (
                        // Pause Icon
                        <svg
                          className="w-10 h-10  text-red-500"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M6 19h4V5H6v14zM14 5v14h4V5h-4z" />
                        </svg>
                      ) : (
                        // Play Icon
                        <svg
                          className="w-10 h-10 text-red-500"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                ) : (
                  <video
                    controls
                    autoPlay
                    className="w-full 2xl:h-[500px] h-[400px] rounded-3xl"
                  >
                    <source src="/video/slide2.mp4" type="video/mp4" />
                  </video>
                )}
              </div> */}
              {/* <div className="relative">
                <img
                  src="https://ontrackagent.com/wp-content/uploads/OnTrack-Slider-templates-4-1.png"
                  alt="Slide 2"
                  className="w-full 2xl:h-[500px]  sm:h-[400px] h-[350px]  rounded-3xl"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Dialog>
                    <DialogTrigger asChild>
                      <button className="bg-white p-2 rounded-full">
                        <svg
                          className="w-10 h-10 text-red-500"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                        >
                          <path d="M8 5v14l11-7z" />
                        </svg>
                      </button>
                    </DialogTrigger>

                    <DialogContent className="max-w-2xl w-full bg-white/95 backdrop-blur-sm border border-neutral-200 p-2 gap-0 shadow-lg rounded-2xl overflow-hidden">
                      <div className="relative w-full aspect-video">
                        <ReactPlayer
                          url="https://www.youtube.com/watch?v=LxlKNgtQRjo"
                          controls
                          width="100%"
                          height="100%"
                        />
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </div> */}
              {/* </Slider> */}
            </div>
          </div>
        </div>
        <div className="max-w-[1700px] mx-auto mt-10">
          <h2 className="text-xl text-white font-medium px-2 md:mb-4">
            Highlighted Videos
          </h2>
          {loadingFree ? (
            <div className="flex gap-x-2">
              {Array.from({ length: 10 }, (_, index) => (
                <div key={index} className="w-[350px]">
                  <VideoCardLoader height="303px" width="340px" />
                </div>
              ))}
            </div>
          ) : errorFree ? (
            <p>Error loading highlighted videos</p>
          ) : membershipVideos?.length === 0 ? (
            <NodataImage
              message="No highlighted videos available right now."
              textColor="text-white"
            />
          ) : (
            <SlickSlider {...cardSliderSettings}>
              {membershipVideos?.map((video, index) => (
                <div key={index} style={{ width: "350px" }}>
                  <VideoCard
                    index={index}
                    video={video}
                    setShowAuthModalVideo={setShowAuthModal}
                    onRowVideoClick={() => rowVideoClick(video)}
                    onRowChannelClick={() => rowChannelClick(video)}
                    onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                    // isPrice={true}
                  />
                </div>
              ))}
            </SlickSlider>
          )}

          {exclusiveVideos?.length > 4 && (
            <button
              onClick={() => handleViewAll("Membership Videos")}
              className="bg-transparent border border-1 border-gray-700 text-white px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 transition"
            >
              View More Videos
            </button>
          )}
        </div>
      </section>
      <div className="bg-gray-100">
        {/* First Section */}
        <div className="max-w-7xl mx-auto text-center px-4 pt-16 pb-10">
          <p className="text-red-500 font-semibold uppercase sm:text-lg text-base mb-2">
            Premium Real Estate Training, Protected and Proven
          </p>
          <h2 className="sm:text-[28px] text-[24px] md:text-[40px] font-semibold sm:!leading-[48px] !leading-[38px] w-[90%] mx-auto text-center !mt-0">
            Join the platform where successful agents learn from successful
            coaches. With advanced DRM protection and revenue-sharing that
            attracts top talent, you get exclusive access to strategies that
            actually work.
          </h2>
          {!account_type && (
            <div className="flex justify-center !mt-10 sm:space-x-7 space-x-3">
              <Button
                onClick={() => handleClick(ACCOUNT_TYPE?.WATCHER)}
                type="submit"
                className="bg-[#ea384c] hover:bg-[#d62d3f] text-white h-10 rounded-lg"
              >
                Start Watching Now
              </Button>
              <div className="flex flex-col items-center">
                <button
                  onClick={() => handleClick(ACCOUNT_TYPE?.CREATOR)}
                  className="border border-1 border-gray-700 bg-black text-white px-3 py-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  Join the Network
                </button>
                <p className="text-xs text-gray-500 mt-2">
                  For Trainers/Creators
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="mx-auto relative bg-white pt-14 pb-14 min-h-80 px-5">
          <Tabs
            defaultValue="exlclusive"
            className="relative max-w-[1700px] mx-auto"
            // onValueChange={(value) => setAccessType(value)}
          >
            <div className="w-full overflow-x-auto px-4">
              <TabsList className="flex overflow-x-auto justify-between w-full gap-3 pb-0">
                <TabsTrigger
                  value="exlclusive"
                  className="text-sm font-medium pb-2 mx-auto min-w-[170px] text-center"
                >
                  Exclusive Videos
                </TabsTrigger>

                <TabsTrigger
                  value="free"
                  className="text-sm font-medium pb-2 mx-auto min-w-[170px] text-center"
                >
                  Free Videos
                </TabsTrigger>
                <TabsTrigger
                  value="promoted-videos"
                  className="text-sm font-medium pb-2 mx-auto min-w-[170px] text-center"
                >
                  Highlighted Videos
                </TabsTrigger>
                <TabsTrigger
                  value="membership"
                  className="text-sm font-medium pb-2 mx-auto min-w-[170px] text-center"
                  // disabled={account_type===ACCOUNT_TYPE?.CREATOR ? false : !channel?.allow_reviews}
                >
                  Included In Membership Videos
                </TabsTrigger>
                <TabsTrigger
                  value="popular-channels"
                  className="text-sm font-medium pb-2 mx-auto min-w-[170px] text-center"
                >
                  Popular Channels
                </TabsTrigger>
                <TabsTrigger
                  value="popular-creators"
                  className="text-sm font-medium pb-2 mx-auto min-w-[170px] text-center"
                >
                  Popular Creator
                </TabsTrigger>
              </TabsList>
            </div>
            <TabsContent value="promoted-videos">
              {/* <PlayListing /> */}
              <div className="max-w-[1700px] mx-auto mt-10 tabs-slider">
                {loadingFree ? (
                  <div className="flex gap-x-2">
                    {Array.from({ length: 10 }, (_, index) => (
                      <div key={index} className="w-[350px]">
                        <VideoCardLoader height="303px" width="340px" />
                      </div>
                    ))}
                  </div>
                ) : errorFree ? (
                  <p>Error loading highlighted videos</p>
                ) : promotedVideos.length === 0 ? (
                  <NodataImage message="No highlighted videos found" />
                ) : (
                  <SlickSlider className="text-left" {...cardSliderSettings}>
                    {promotedVideos.map((video: any, index: any) => (
                      <VideoCard
                        key={index}
                        video={video}
                        onRowVideoClick={() =>
                          video.access_type === "membership"
                            ? rowVideoClickMembership(video)
                            : rowVideoClick(video)
                        }
                        onRowChannelClick={() => rowChannelClick(video)}
                        onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                        // isPrice={true}
                      />
                    ))}
                  </SlickSlider>
                )}
                {promotedVideos.length > 4 && (
                  <button
                    onClick={() => handleViewAll("Promoted Videos")}
                    className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                  >
                    View Highlighted Videos
                  </button>
                )}
              </div>
            </TabsContent>
            <TabsContent value="free">
              <div className="max-w-[1700px] mx-auto mt-10">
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
                  <SlickSlider className="text-left" {...cardSliderSettings}>
                    {videos.map((video: any, index: any) => (
                      <VideoCard
                        key={index}
                        video={video}
                        onRowVideoClick={() =>
                          video.access_type === "membership"
                            ? rowVideoClickMembership(video)
                            : rowVideoClick(video)
                        }
                        onRowChannelClick={() => rowChannelClick(video)}
                        onRowCreatorClick={(e) => rowCreatorClick(e, video)}
                        isPrice={video?.access_type === "exclusive"}
                      />
                    ))}
                  </SlickSlider>
                )}
                <button
                  onClick={() => handleViewAll("Free Videos")}
                  className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  View More Free Videos
                </button>
              </div>
            </TabsContent>
            <TabsContent value="exlclusive">
              <div className="max-w-[1700px] mx-auto mt-10">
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
                <button
                  onClick={() => handleViewAll("Exclusive Videos")}
                  className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  View More Exclusive Videos
                </button>
              </div>
            </TabsContent>
            <TabsContent value="membership">
              {/* <Reviews channel={channel} id={id} /> */}
              <div className="max-w-[1700px] mx-auto mt-10">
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
                <button
                  onClick={() => handleViewAll("Membership Videos")}
                  className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  View More Included In Membership Videos
                </button>
              </div>
            </TabsContent>
            <TabsContent value="popular-channels">
              {/* <Reviews channel={channel} id={id} /> */}
              <div className="max-w-[1700px] mx-auto mt-10">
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
                <button
                  onClick={() => handleViewAll("Popular Channels")}
                  className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  View More Channels
                </button>
              </div>
            </TabsContent>
            <TabsContent value="popular-creators">
              {/* <Reviews channel={channel} id={id} /> */}
              <div className="max-w-[1700px] mx-auto mt-10 slider-card-width">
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
                    <SlickSlider {...ProfileCardcardSliderSettings}>
                      {creators.map((data, index) => (
                        <div key={index} className="md:w-[350px] w-[200px]">
                          <ProfileCard profile={data} />
                        </div>
                      ))}
                    </SlickSlider>
                  </div>
                )}
                <button
                  onClick={() => handleViewAll("Popular Creators")}
                  className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  View More Creators
                </button>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Second Section */}
        <div className="pt-16 relative bg-[#f3f4f6]">
          <div className="absolute bottom-0 2xl:top-[35%] top-[34%] left-0 w-full h-[64%] bg-[#FFFFFF] z-0"></div>
          <div className="relative z-10 ">
            <p className="text-red-500 font-semibold uppercase text-lg text-center">
              MEET OUR MOST POPULAR CREATORS
            </p>
            <h2 className="sm:text-[28px] text-[24px] md:text-[40px] font-semibold sm:!leading-[48px] !leading-[38px] w-[90%] mx-auto text-center !mt-0 mb-12">
              Learn from the best online trainers and creators
            </h2>
            <div className="mt-6 pb-14">
              {/* <Slider
                {...sliderSettings}
                className="w-full 2xl:h-[450px] sm:h-[400px] h-[350px] max-w-[830px] mx-auto"
              >
                <div className="2xl:h-[450px] sm:h-[400px] h-[350px] flex items-center justify-center text-white text-lg font-bold rounded-2xl">
                  <img
                    src="https://ontrackagent.com/wp-content/uploads/5.png"
                    alt="Slide 2"
                    className="w-full 2xl:h-[450px] sm:h-[400px] h-[350px] rounded-2xl object-cover"
                  />
                </div>
                <div className="2xl:h-[450px] sm:h-[400px] h-[350px] flex items-center justify-center text-white text-lg font-bold rounded-2xl">
                  <img
                    src="https://ontrackagent.com/wp-content/uploads/OnTrack-Slider-templates-4-1.png"
                    alt="Slide 2"
                    className="w-full 2xl:h-[450px] sm:h-[400px] h-[350px] rounded-2xl object-cover"
                  />
                </div>
              </Slider> */}

              <div className="max-w-[1700px] mx-auto 2xl:px-0 px-4 pb-10 pt-4 slider-card-width">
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
                    <SlickSlider {...ProfileCardcardSliderSettings}>
                      {creators.map((data, index) => (
                        <div key={index}>
                          <ProfileCard profile={data} />
                        </div>
                      ))}
                    </SlickSlider>
                  </div>
                )}
                <button
                  onClick={() => handleViewAll("Popular Creators")}
                  className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
                >
                  View More Creators
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className=" relative">
        <div className="relative z-10 pt-16 bg-[#f3f4f6]">
          <p className="text-red-500 font-semibold uppercase text-lg text-center">
            100% FREE. START LEARNING TODAY!
          </p>
          <h2 className="sm:text-[28px] text-[24px] md:text-[40px] text-center font-semibold sm:!leading-[48px] !leading-[38px] w-[90%] mx-auto !mt-0 mb-14">
            Start learning with free online videos
          </h2>
          <div className="mt-6 pb-14 px-4">
            <div className="max-w-[1700px] mx-auto">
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
              <button
                onClick={() => handleViewAll("Free Videos")}
                className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-70 hover:text-white0 transition"
              >
                View More Free Videos
              </button>
            </div>
          </div>
        </div>
      </div>

      <section
        ref={sectionRef}
        className="max-w-full py-14 bg-black relative overflow-hidden "
      >
        <div className="mx-auto px-4 py-3 relative z-20">
          <div className="text-center">
            <h1 className="sm:text-[28px] text-[24px] md:text-[40px] font-semibold sm:!leading-[48px] !leading-[38px] w-[90%] mx-auto text-center !mt-0 text-white mb-4">
              Trusted by Real Estate Enthusiasts Across the Globe
            </h1>
            <p className="text-[#babbcb] text-xl font-normal mx-auto">
              Helping buyers, sellers, and investors achieve their goals with
              unparalleled tools, insights, and support.
            </p>
          </div>
          {/*
          <div className="grid grid-cols-1 md:grid-cols-3 sm:gap-8 gap-4 max-w-4xl mx-auto text-center">
            <div className="p-6">
              {isVisible && (
                <CountUp
                  className="sm:text-5xl text-4xl font-extrabold text-[#D71E3A]"
                  start={0}
                  end={100}
                  duration={2.5}
                  suffix="% "
                />
              )}
              <p className="text-[#D71E3A] text-lg font-medium mt-2">
                Satisfaction Guaranteed.
              </p>
            </div>

            <div className="p-6">
              {isVisible && (
                <CountUp
                  className="sm:text-5xl text-4xl font-extrabold mb-2 text-[#D71E3A]"
                  start={0}
                  end={24}
                  duration={2.5}
                  suffix="/7 "
                />
              )}
              <p className="text-[#D71E3A] text-lg font-medium mt-2">Support</p>
            </div>

            <div className="p-6">
              {isVisible && (
                <div className="">
                  <CountUp
                    className="sm:text-5xl text-4xl font-extrabold text-[#D71E3A]"
                    start={0}
                    end={100000}
                    duration={2.5}
                    separator=","
                    suffix="+ "
                  />
                  <span></span>
                </div>
              )}
              <p className="text-[#D71E3A] text-lg font-medium mt-2">
                Happy Clients
              </p>
            </div>
          </div> */}
        </div>
        {/* <div className="home-banner-bg-left"></div>
        <div className="home-banner-bg-right"></div> */}
      </section>

      <div className="bg-gray-100 py-10 px-4 flex justify-center">
        <div className="max-w-2xl w-full text-center">
          <Slider {...sliderConfig}>
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="p-6">
                <div className="text-red-500 text-3xl">
                  <img
                    src="/images/quotes.png"
                    alt="quotes"
                    className="w-14 mx-auto mb-5"
                  />
                </div>
                <p className="text-gray-700 italic text-lg">
                  {testimonial.quote}
                </p>
                <div className="mt-4 flex flex-col items-center">
                  {/* <img
                    src={testimonial.image}
                    alt={testimonial.name}
                    className="w-16 h-16 rounded-full border"
                  /> */}
                  <p className="mt-2 text-gray-900 font-medium italic">
                    {testimonial.name}
                  </p>
                </div>
              </div>
            ))}
          </Slider>
        </div>
      </div>
      <Footer setShowModal={setShowAuthModal} showModal={showModal} />
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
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

      <LoginAsPopup
        open={showModal}
        closeIcon={() => setShowModal(false)}
        method={type}
        callbackUrl={callbackUrl}
      />
    </>
  );
};

export default withPublic(App);
