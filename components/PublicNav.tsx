// @ts-nocheck
/* eslint-disable */
import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { useAuth } from "@/context/auth-context";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import {
  Bell,
  LogOut,
  MenuIcon,
  MountainIcon,
  SearchIcon,
  ChevronDown,
} from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { MouseEvent, ReactNode, useEffect, useState } from "react";
import LoginAsPopup from "./model/LoginAsPopup";
import { Input } from "./ui/input";
import { useCategories } from "@/customHooks/useCategory";
import { useGlobal } from "@/context/gloabl-context";
import { ShoppingBag } from "lucide-react";
import { toast } from "react-toastify";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import Loader from "./common/Loader";
import SearchComponent from "./SearchComponent";
import SwitchModal from "./model/SwitchModel";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import VideoCard from "./cards-layout/VideoCard";
import DialogueVideo from "./cards-layout/dialogueVideo";
import { usePathname } from "next/navigation";
import Api from "@/services/ApiServices";

const dummyData: any = [
  {
    id: 1,
    title: "Exploring the Mountains",
    description: "An amazing journey...",
    thumbnail_url: "https://via.placeholder.com/350x200?text=Mountain",
    duration: "00:12:30",
    views: 12345,
    price: 9.99,
    access_type: "paid",
    is_featured: true,
    category_id: [1],
    created_at: "2024-12-10T10:00:00Z",
    updated_at: "2025-01-10T12:00:00Z",
    creator_name: "John Doe",
    creator_profile_picture: "https://via.placeholder.com/100x100?text=John",
    channel_id: 101,
    channel_name: "Adventure Channel",
    mux_playback_url: "",
    mux_thumbnail_url: "",
    mux_gif_url: "",
    video_creator_id: "creator_001",
    privacy_type: "public",
    is_purchased: false,
    purchased_amount: 0,
  },
  // ... more videos
];
interface IndexProps {
  handleOpenModal: any;
  handleCloseModal: () => void;
}

const PublicNav = ({ handleOpenModal, handleCloseModal }: IndexProps) => {
  const { user, loading: UserLoading } = useAuth();
  const {
    setaccount_type,
    account_type,
    updateAccountType,
    setAccountTypeLoading,
  } = useGlobal();
  const router = useRouter();
  const { setSelectedCategory } = useGlobal();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false); // State for modal
  const [popoverOpenForSwitch, setPopoverOpenForSwitch] = useState(false);
  const [open, setOpen] = useState(false);
  const [promotedVideos, setPromotedVideos] = useState<any>(dummyData);
  const [showWatcherMenu, setShowWatcherMenu] = useState(false);
  const [openSheet, setOpenSheet] = useState(false);
  const [showSwitchMenu, setShowSwitchMenu] = useState(false);
  const [allVideo, setAllVideos] = useState([]);

  const closeWatcherMenu = () => setShowWatcherMenu(false);

  // Navigation links
  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Categories", href: "/categories" },
    // { label: "Marketplace", href: "/marketplace" },
    { label: "Find a Creator", href: "/find-trainer" },
    { label: "About Us", href: "/about-us" },
    { label: "Pricing", href: "/pricing" },
    { label: "Blogs", href: "/blogs" },
  ];

  const pathname = usePathname();

  const showHeader = !pathname?.includes("live-videos");

  const [isOpen, setIsOpen] = useState(false);

  const toggleDropdown = () => {
    setIsOpen((prev) => !prev);
  };

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";

  // Initialize account type from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const currentAccountType = getAccountType();
      setaccount_type(currentAccountType);
    }
  }, []);

  // Listen for account type changes
  useEffect(() => {
    // Function to handle account type changes
    const handleAccountTypeChanged = () => {
      const currentAccountType = getAccountType();
      setaccount_type(currentAccountType);
    };

    // Add event listener for the custom event
    window.addEventListener("account-type-changed", handleAccountTypeChanged);

    // Clean up
    return () => {
      window.removeEventListener("account-type-changed", handleAccountTypeChanged);
    };
  }, []);

  const handleWarning = () => {
    toast.warn("This feature is under progress.", {
      position: "top-center",
      autoClose: 5000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
    });
  };

  const {
    data: categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();

  const handleRedirection = (e: "Login" | "SignUP") => {
    if (e == "Login") {
      router.push(
        `/auth/login?callbackUrl=${encodeURIComponent(router.asPath)}`
      );
    } else {
      handleOpenModal(
        <LoginAsPopup
          callbackUrl={router.asPath}
          open={true}
          closeIcon={handleCloseModal}
          method={e}
        />
      );
    }
  };

  const closePopover = () => {
    setPopoverOpen(false);
  };
  const getAllLiveStreams = async () => {
    try {
      const response = await Api.getAllLiveStreams({
        page: 1,
        limit: 10,
      });
      if (response.status) {
        setAllVideos(response.data.liveStreams);
      }
    } catch (err) {
      setAllVideos([]);
    }
  };
  useEffect(() => {
    getAllLiveStreams();
    const handleRouteChange = (url: any) => {
      setTimeout(() => {
        window.scroll({
          top: 0,
          behavior: "smooth",
        });
      }, 0); // Set timeout to 0 to ensure it runs after the current call stack is clear
    };

    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.events]);
  const handleCategory = (category: any) => {
    setIsPopoverOpen(false); // Close the popover
    setSelectedCategory(() => category);
    localStorage.setItem("selectedCategory", JSON.stringify(category));

    router.push({
      pathname: "/search_result",
      query: { type: "category_list", search: category.id },
    });
  };

  const handleSignOut = async () => {
    localStorage.clear();
    await signOut(auth);
    router.push("/"); // Redirect to login after sign-out
  };

  const rowVideoClick = (video: any) => {};

  const rowChannelClick = (video: any) => {};

  interface Video {
    creator_name: string;
    [key: string]: any; // Add other properties as needed
  }

  const rowCreatorClick = (
    e: MouseEvent<Element, MouseEvent>,
    video: Video
  ) => {
    e.stopPropagation();
  };

  const setShowAuthModal = (value: any) => {};

  const notifications = [
    {
      id: "1",
      title: "Master the essentials of being a Video Creator on OnTrack Agent.",
      date: "24 Mar",
    },
    {
      id: "2",
      title: "Master the essentials of being a Video Creator on OnTrack Agent.",
      date: "24 Mar",
    },
    {
      id: "3",
      title: "Master the essentials of being a Video Creator on OnTrack Agent.",
      date: "24 Mar",
    },
    {
      id: "4",
      title: "Master the essentials of being a Video Creator on OnTrack Agent.",
      date: "24 Mar",
    },
  ];

  // Check if the current route contains "auth"
  const isAuthRoute = router.pathname.includes("auth");
  if (UserLoading) {
    return (
      <div>
        <Loader />
      </div>
    );
  }

  const handleLogoClick = async () => {
    if (isAuthRoute) {
      await signOut(auth);
      router.push("/", undefined, { scroll: true });
    } else {
      router.push("/", undefined, { scroll: true });
    }
    typeof window !== "undefined" &&
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });

    setTimeout(() => {}, 500);
  };

  const handleSwitchToCreator = () => {
    setPopoverOpenForSwitch(false);
    setModalOpen(true); // Open the modal
  };

  const confirmSwitchToCreator = async () => {
    // Update localStorage and global state
    // 
    const updatedUserDataFfter = localStorage.getItem("userInfo") || "";

    const parsedUserInfo = JSON.parse(updatedUserDataFfter);

    // 
    await updateAccountType(ACCOUNT_TYPE?.CREATOR);

    if (parsedUserInfo?.account_type === ACCOUNT_TYPE?.WATCHER) {

      await router.push("/profile");
    } else {
      await router.push("/video-creator-dashboard");
    }

    setModalOpen(false);
  };

  return (
    <>
      <Head>
        <title>On Track Agent</title>
        <meta name="description" content="Generated by create next app" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="flex justify-between items-center sm:h-16 px-4 md:px-6 h-20 w-full bg-black  top-0 z-30 py-3 fixed">
        <div className="flex items-center mr-5">
          <p className="flex items-center" onClick={handleLogoClick}>
            <Image
              alt="OnTrack Agent Logo"
              src="/images/logo.png"
              width={100}
              height={32}
              className="object-contain max-w-[100px] h-auto cursor-pointer"
            />
          </p>
        </div>

        <Sheet open={openSheet} onOpenChange={setOpenSheet}>
          <div className="flex items-center gap-4 lg:hidden">
            {/* <Link
              href="/creator"
              className="px-4 py-2 bg-yellow-500 text-black rounded-full hover:bg-yellow-600 transition leading-none"
            >
              Creator
            </Link> */}
            {user ? (
              <div className="flex items-center gap-3">
                {/* <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                  <Bell />
                </div> */}

                {/* <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-sm">
                      {user.email?.charAt(0).toUpperCase()}
                    </div> */}
              </div>
            ) : (
              <>
                <Link
                  href="/auth/login"
                  className="text-sm underline hover:text-gray-400"
                >
                  Sign In
                </Link>
                <Button
                  onClick={() => handleRedirection("SignUP")}
                  className="text-sm w-16 cursor-pointer "
                >
                  Sign Up
                </Button>
              </>
            )}
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden">
                <MenuIcon className="h-6 w-6" />
                <span className="sr-only">Toggle navigation menu</span>
              </Button>
            </SheetTrigger>
          </div>
          {!isAuthRoute && (
            <SheetContent side="left">
              <div className="grid gap-2 py-6">
                {navLinks.map((link, index) =>
                  link.label === "Categories" ? (
                    <div className="relative" key={link.label}>
                      <p
                        onClick={() => {
                          toggleDropdown();
                        }}
                        className={`px-3 py-2 rounded transition text-black text-sm font-normal flex items-center cursor-pointer ${
                          router.pathname === "/search_result"
                            ? "bg-primary-default text-white"
                            : "hover:bg-gray-700 hover:text-white"
                        }`}
                      >
                        {link.label}
                        <ChevronDown
                          className={`ml-1 w-5 h-5 transition-transform ${
                            isOpen ? "rotate-180" : "rotate-0"
                          }`}
                        />
                      </p>

                      {isOpen && (
                        <div className="absolute z-10 right-0 mt-2 bg-white p-2 rounded-lg shadow-md w-[200px] text-wrap h-[350px] overflow-y-auto">
                          {categoryLoading && <p>Loading...</p>}
                          {categoryError && <p>Error</p>}
                          {!categoryLoading && !categoryError && categories && (
                            <>
                              {categories?.map((category) => (
                                <div
                                  key={category?.id}
                                  className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md capitalize"
                                  onClick={() => {
                                    handleCategory(category);
                                    setOpenSheet(false);
                                    setIsOpen(false);
                                  }}
                                >
                                  {category?.name}
                                </div>
                              ))}
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    ((account_type === "watcher" && link.href !== "/pricing") ||
                      !account_type) && (
                      <Link
                        key={index}
                        href={link.href}
                        className={`px-3 py-2 rounded transition text-black text-sm font-normal text-nowrap ${
                          router.pathname === link.href
                            ? "bg-primary-default text-white"
                            : "hover:bg-gray-700"
                        }`}
                        prefetch={false}
                        onClick={() => {
                          setOpenSheet(false);
                        }}
                      >
                        {link.label}
                      </Link>
                    )
                  )
                )}

                {user && (
                  <p
                    className="text-sm text-black hover:text-gray-400 text-nowrap px-3 py-2 rounded-lg cursor-pointer"
                    onClick={() => {
                      router.push("/my_library");
                      setOpenSheet(false);
                    }}
                  >
                    My Library
                  </p>
                )}
              </div>

              <div className="ml-auto flex items-center gap-4">
                {account_type === ACCOUNT_TYPE?.WATCHER && (
                  <div className="relative">
                    <div
                      className="px-4 py-2 text-sm text-[#92400E] bg-[#FEF3C7] rounded-full hover:bg-yellow-600 transition leading-none font-medium cursor-pointer"
                      onClick={() => setShowSwitchMenu(!showSwitchMenu)}
                    >
                      Watcher
                    </div>

                    {showSwitchMenu && (
                      <div
                        className="absolute left-0 mt-1 w-fit bg-white shadow-md px-5 py-3 rounded-md z-50"
                        onClick={() => {
                          setShowSwitchMenu(false);
                          setOpenSheet(false);
                          handleSwitchToCreator();
                        }}
                      >
                        <p className="text-sm font-normal text-[#374151] w-[150px] cursor-pointer">
                          Switch to Creator
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {user ? (
                  <div className="flex items-center gap-3">
                    {/* <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                      <Bell />
                    </div> */}

                    <div className="relative">
                      <Avatar
                        onClick={() => {
                          setShowWatcherMenu(!showWatcherMenu);
                        }}
                        className="w-8 h-8 cursor-pointer border-[2px] border-[#757575]"
                      >
                        <AvatarImage
                          src={userData?.user_profile?.profile_picture}
                          alt={userData?.name}
                        />
                        <AvatarFallback className="capitalize">
                          {userData?.name?.[0]}
                        </AvatarFallback>
                      </Avatar>

                      {showWatcherMenu && (
                        <div className="absolute -left-10 mt-2 mr-4 w-60 bg-white shadow-lg rounded-lg p-1 z-50">
                          <div className="absolute bg-[#ff3a58] creator_card_bg w-60 h-[50px] top-0 left-0 rounded-t-lg"></div>

                          <div className="flex flex-col items-center py-2 cursor-pointer border-b mb-2 pt-[25px]">
                            <div className="flex flex-col justify-center items-center">
                              <Avatar
                                onClick={() => {
                                  closeWatcherMenu();
                                  setOpenSheet(false);
                                  router.push("/watcher-profile");
                                }}
                                className="h-[60px] w-[60px]"
                              >
                                <AvatarImage
                                  src={userData?.user_profile?.profile_picture}
                                  alt={userData?.name}
                                />
                                <AvatarFallback className="capitalize">
                                  {userData?.name?.[0]}
                                </AvatarFallback>
                              </Avatar>
                            </div>
                            <div className="text-[14px] mt-1 z-10 font-semibold text-black text-center max-w-40 line-clamp-1">
                              {userData?.name}
                            </div>
                            <div className="text-[11px] z-10 font-semibold text-gray-600">
                              {userData?.email}
                            </div>
                          </div>

                          <Link
                            href="/watcher-profile"
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                            onClick={() => {
                              closeWatcherMenu();
                              setOpenSheet(false);
                            }}
                          >
                            My Profile
                          </Link>
                          <Link
                            href="/faq/watcher"
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                            onClick={() => {
                              closeWatcherMenu();
                              setOpenSheet(false);
                            }}
                          >
                            FAQs
                          </Link>
                          <Link
                            href="/terms-conditions"
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                            onClick={() => {
                              closeWatcherMenu();
                              setOpenSheet(false);
                            }}
                          >
                            Terms & Conditions
                          </Link>
                          <Link
                            href="/"
                            onClick={() => {
                              handleSignOut();
                              setOpenSheet(false);
                            }}
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          >
                            Logout
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      className="text-sm underline hover:text-gray-400"
                    >
                      Login
                    </Link>
                    <Button
                      onClick={() => handleRedirection("SignUP")}
                      className="text-sm w-16 cursor-pointer "
                    >
                      Sign Up
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          )}
        </Sheet>

        <nav className="hidden lg:flex gap-6 justify-between w-full ml-7">
          {!isAuthRoute && (
            <>
              <div className="flex items-center gap-6">
                {navLinks.map((link, index) =>
                  link.label === "Categories" ? (
                    <Popover
                      key={index}
                      open={isPopoverOpen}
                      onOpenChange={setIsPopoverOpen}
                    >
                      <PopoverTrigger asChild>
                        <p
                          className={`px-3 py-2 rounded transition text-text_gray text-sm font-normal flex items-center cursor-pointer ${
                            router.pathname === "/search_result"
                              ? "bg-[#D71E3A47] text-white"
                              : "hover:bg-gray-700"
                          }`}
                        >
                          {link.label}
                          <ChevronDown
                            className={`ml-1 w-5 h-5 transition-transform ${
                              isPopoverOpen ? "rotate-180" : "rotate-0"
                            }`}
                          />
                        </p>
                      </PopoverTrigger>
                      <PopoverContent
                        className="bg-white p-2 rounded-lg shadow-md w-[200px] text-wrap h-[350px] overflow-y-auto"
                        align="end"
                        sideOffset={10}
                        alignOffset={-30}
                      >
                        <div>
                          {categoryLoading && <p>Loading...</p>}
                          {categoryError && <p>Error </p>}
                          {!categoryLoading && !categoryError && categories && (
                            <>
                              {categories.map((category) => (
                                <div
                                  key={category?.id}
                                  className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md capitalize"
                                  onClick={() => handleCategory(category)}
                                >
                                  {category?.name}
                                </div>
                              ))}
                            </>
                          )}
                        </div>
                      </PopoverContent>
                    </Popover>
                  ) : (
                    ((account_type === "watcher" && link.href !== "/pricing") ||
                      !account_type) && (
                      <Link
                        key={index}
                        href={link.href}
                        className={`px-3 py-2 rounded transition text-text_gray text-sm font-normal text-nowrap ${
                          router.pathname === link.href
                            ? "bg-[#D71E3A47] text-white"
                            : "hover:bg-gray-700"
                        }`}
                        prefetch={false}
                      >
                        {link.label}
                      </Link>
                    )
                  )
                )}
              </div>
              <div className="ml-auto flex items-center gap-5">
                <div className="relative flex items-center ">
                  <SearchComponent />
                </div>
                {account_type === ACCOUNT_TYPE?.WATCHER && (
                  <Popover
                    open={popoverOpenForSwitch}
                    onOpenChange={setPopoverOpenForSwitch}
                  >
                    <PopoverTrigger asChild>
                      <div className="px-4 py-2 text-sm text-[#92400E] bg-[#FEF3C7] rounded-full hover:bg-yellow-600 transition leading-none font-medium cursor-pointer">
                        Watcher
                      </div>
                    </PopoverTrigger>
                    <PopoverContent
                      align="end"
                      className="w-fit px-5 py-3 mt-1"
                      onClick={handleSwitchToCreator}
                    >
                      <p className="text-sm font-normal text-[#374151] cursor-pointer">
                        Switch to Creator
                      </p>
                    </PopoverContent>
                  </Popover>
                )}
                {!user && (
                  <>
                    <p
                      onClick={() => handleRedirection("SignUP")}
                      className="text-sm text-primary-default text-nowrap cursor-pointer"
                    >
                      Sign Up
                    </p>
                    <Button
                      onClick={() => handleRedirection("Login")}
                      className="text-sm w-16 "
                    >
                      Log In
                    </Button>
                  </>
                )}
                {user && (
                  <p
                    className="text-sm text-white hover:text-gray-400 text-nowrap bg-[#D71E3A47] px-3 py-2 rounded-lg text-white cursor-pointer"
                    onClick={() => router.push("/my_library")}
                  >
                    My Library
                  </p>
                )}
                {user && (
                  <div className="flex items-center gap-4">
                    <Popover>
                      <PopoverTrigger asChild>
                        {/* <div className="w-8 h-8 text-white bg-gray-700 rounded-full flex items-center justify-center text-sm cursor-pointer">
                          <Bell className="text-[#9CA3AF] w-5" />
                        </div> */}
                      </PopoverTrigger>
                      <PopoverContent align="end" className="w-96 p-0 mt-1">
                        <div className="px-4 pt-2">
                          <h2 className="text-xl font-semibold">
                            Notifications
                          </h2>
                        </div>
                        <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
                          {notifications.map((notification) => (
                            <div
                              key={notification.id}
                              className={cn(
                                "flex items-start gap-3 p-4 hover:bg-gray-50 transition-colors duration-200",
                                "cursor-pointer group"
                              )}
                              onClick={closePopover}
                            >
                              <div className="mt-1 flex-shrink-0">
                                <div className="w-9 h-9 rounded-[8px] bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors duration-200">
                                  <Bell className="w-5 h-5 text-red-400 group-hover:text-red-500 transition-colors duration-200" />
                                </div>
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-start">
                                  <p className="text-sm font-normal leading-5 flex-1">
                                    {notification.title}
                                  </p>
                                  <p className="text-xs text-[#999999] ml-4 flex-shrink-0">
                                    {notification.date}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </PopoverContent>
                    </Popover>
                    <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
                      <PopoverTrigger asChild>
                        <Avatar
                          onClick={() => setPopoverOpen(!popoverOpen)}
                          className="w-8 h-8 cursor-pointer border-[2px] border-[#757575]"
                        >
                          <AvatarImage
                            src={userData?.user_profile?.profile_picture}
                            alt={userData?.name}
                          />
                          <AvatarFallback className="capitalize">
                            {userData?.name?.[0]}
                          </AvatarFallback>
                        </Avatar>
                      </PopoverTrigger>
                      <PopoverContent
                        align="start"
                        className="w-64 p-1 mt-1 mr-4"
                      >
                        <div className="absolute bg-[#ff3a58] creator_card_bg mr-4 w-64 h-[50px] -ml-1  -mt-1 rounded-t-lg"></div>
                        <div className="flex flex-col items-center ml-2 py-2 cursor-pointer border-b mb-2">
                          <div className="flex flex-col justify-center items-center mr-2">
                            <Avatar
                              onClick={() => {
                                closePopover();
                                router.push("/watcher-profile");
                              }}
                              className="h-[60px] w-[60px]"
                            >
                              <AvatarImage
                                src={userData?.user_profile?.profile_picture}
                                alt={userData?.name}
                              />
                              <AvatarFallback className="capitalize">
                                {userData?.name?.[0]}
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div className="text-[14px] mt-1 z-10 font-semibold text-black text-center max-w-40 line-clamp-1">
                            {userData?.name}
                          </div>
                          <div className="text-[11px] z-10 font-semibold text-gray-600">
                            {userData?.email}
                          </div>
                        </div>
                        <Link
                          href="/watcher-profile"
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          onClick={closePopover}
                        >
                          My Profile
                        </Link>
                        <Link
                          href="/faq/watcher"
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          onClick={closePopover}
                        >
                          FAQs
                        </Link>
                        {/* <Link
                          href="/"
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          onClick={closePopover}
                        >
                          Plans & Pricing
                        </Link> */}
                        <Link
                          href="/terms-conditions"
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          onClick={closePopover}
                        >
                          Terms & Conditions
                        </Link>
                        {/* <Link
                          href="/"
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          onClick={closePopover}
                        >
                          Contact Us
                        </Link> */}
                        <Link
                          href="/"
                          onClick={handleSignOut}
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                        >
                          Logout
                        </Link>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              </div>
            </>
          )}
        </nav>
      </header>

      <div className="sm:mt-16 mt-20"></div>
      {allVideo.length > 0 && (
        <header
          onClick={() => router.push("/live-streams")}
          className="flex justify-between items-center sm:h-14 px-4 md:px-6 h-20 w-full cursor-pointer gradient-animation text-white  top-0 z-20 py-3 "
        >
          <div className="flex items-center gap-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              className="lucide lucide-radio-icon lucide-radio zoom-animation1"
            >
              <path d="M4.9 19.1C1 15.2 1 8.8 4.9 4.9" />
              <path d="M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5" />
              <circle cx="12" cy="12" r="2" />
              <path d="M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5" />
              <path d="M19.1 4.9C23 8.8 23 15.1 19.1 19" />
            </svg>
            <span className="text-sm font-semibold">LIVE</span>
          </div>
          <p className="text-center w-full flex justify-center items-center">
            {" "}
            Creators are Live Now! Jump in and explore trending sessions
            happening right now.
            <div className="text-sm cursor-pointer w-fit pl-[8px] zoom-animation2 underline">
              Watch Now
            </div>
          </p>
        </header>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="p-4">
          <DialogHeader>
            <DialogTitle className="text-2xl font-medium text-[#111827]">
              Sign Up
            </DialogTitle>
          </DialogHeader>
          {promotedVideos?.map((video: any, index: any) => (
            <div
              key={index}
              className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 mt-4"
            >
              <DialogueVideo
                index={index}
                video={video}
                setShowAuthModalVideo={setShowAuthModal}
                onRowVideoClick={() => rowVideoClick(video)}
                onRowChannelClick={() => rowChannelClick(video)}
                onRowCreatorClick={(e: any) => rowCreatorClick(e, video)}
                isPrice={true}
              />
            </div>
          ))}
        </DialogContent>
      </Dialog>

      <SwitchModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmSwitchToCreator}
        accountType={ACCOUNT_TYPE?.WATCHER}
      />
    </>
  );
};

export default PublicNav;
