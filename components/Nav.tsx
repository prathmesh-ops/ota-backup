import Head from "next/head";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/router";
import { useAuth } from "@/context/auth-context";
import { signOut } from "firebase/auth";
import { auth } from "../firebaseConfig";
import { Bell, LogOut, MenuIcon, MountainIcon } from "lucide-react";
import {
  Popover,
  PopoverTrigger,
  PopoverContent,
} from "@/components/ui/popover";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import Loader from "./common/Loader";
import { SubscribeOta } from "./common/SubscribeOta";
import { SetupStripeModal } from "./common/SetupStripeModal";
import { useGlobal } from "@/context/gloabl-context";
import SwitchModal from "./model/SwitchModel";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Api from "@/services/ApiServices";
import { usePathname } from "next/navigation";

const Nav = () => {
  const { user, loading: UserLoading } = useAuth();
  const { setaccount_type, updateAccountType, setAccountTypeLoading, accountTypeLoading } =
    useGlobal();
  const router = useRouter();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [popoverOpenForSwitch, setPopoverOpenForSwitch] = useState(false);

  const [showSubscriptionModal, setShowSubScriptionModal] = useState(false);
  const [showStripeSubscriptionModal, setShowStripeSubScriptionModal] =
    useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Add loading state

  const [modalOpen, setModalOpen] = useState(false); // State for modal
  const [showSwitcher, setShowSwitcher] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const closeUserMenu = () => setShowUserMenu(false);

  const pathname = usePathname();
  const hideButton = pathname === "/auth/login" || pathname === "/auth/signup";

  const closePopover = () => {
    setPopoverOpen(false);
  };

  const handleSignOut = async () => {
    localStorage.clear();
    
    await signOut(auth);
    router.push("/"); // Redirect to login after sign-out
  };
  const setProfileInfo = async () => {
    const userInfo = await Api.authenticateUser();
    if (userInfo.status === true) {
      const updatedUserDataFfter = {
        ...userInfo.data,
      };
      localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
      setUserData(updatedUserDataFfter);
      const storedProfilePercentage =
        updatedUserDataFfter?.user_profile?.profile_completion ?? 0;
    }
  };
  useEffect(() => {
    if (typeof window !== "undefined") {
      setProfileInfo();
    }
  }, [router.pathname]);

  useEffect(() => {
    const handleRouteChange = (url: string) => {
      window.scroll({
        top: 0,
        behavior: "smooth",
      });
    };

    router.events.on("routeChangeComplete", handleRouteChange);
    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.events]);

  // Navigation links
  const navLinks = [
    { label: "Dashboard", href: "/video-creator-dashboard" },
    { label: "Channels", href: "/channel" },
    { label: "Blog", href: "/blogs" },
    // { label: "Analytics", href: "/analytics" },
    // { label: "Offers", href: "/offers" },
    // { label: "My Store", href: "/store" },
  ];

  type Notification = {
    id: string;
    title: string;
    date: string;
  };

  const notifications: Notification[] = [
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
      localStorage.clear();
      await signOut(auth);
      router.push("/");
    } else {
      router.push("/video-creator-dashboard");
    }
  };
  const onNavLink = (link: any) => {
    if (
      userData?.user_profile?.profile_completion === 80 || userData?.user_profile?.profile_completion === 100||
      link === "/video-creator-dashboard"
    ) {
      router.push(link);
    } else if (
      userData?.user_profile?.profile_completion === 80 ||
      link === "/video-creator-dashboard"
    ) {
      setShowStripeSubScriptionModal(true);
    } else {
      setShowSubScriptionModal(true);
      // router.push(link);
    }
  };
  const handleSwitchToWatcher = () => {
    setPopoverOpenForSwitch(false);
    setModalOpen(true); // Open the modal
  };

  const confirmSwitchToWatcher = async () => {
    // Set loading state to true
    setIsLoading(true);

    try {
      // Wait for account type update to complete
      await updateAccountType(ACCOUNT_TYPE?.WATCHER);

      // Only redirect after the update is complete


      await router.push("/");


    } catch (error) {
      // Handle any errors
      console.error("Error switching to watcher mode:", error);
    } finally {
      // Always close the modal and reset loading state
      setModalOpen(false);
      setIsLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>On Track Agent</title>
        <meta name="description" content="Generated by create next app" />
        <link rel="icon" href="/favicon.ico" />
      </Head>

      <header className="flex justify-between sm:h-16 h-20 w-full shrink-0 items-center px-4 md:px-6 gap-12 bg-black fixed top-0 z-20 ">
        <div className="flex items-center">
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
        <Sheet open={open} onOpenChange={setOpen}>
          <div className="flex items-center gap-4 lg:hidden">
            {/* <Link
            href="/creator"
            className="px-4 py-2 bg-yellow-500 text-black rounded-full hover:bg-yellow-600 transition leading-none"
          >
            Creator
          </Link> */}
            {!hideButton && (
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden">
                  <MenuIcon className="h-6 w-6" />
                  <span className="sr-only">Toggle navigation menu</span>
                </Button>
              </SheetTrigger>
            )}
          </div>
          {!isAuthRoute && (
            <SheetContent side="left">
              <div className="grid gap-2 py-6 text-left">
                {navLinks.map((link, index) => (
                  <Button
                    key={index}
                    onClick={() => {
                      onNavLink(link.href);
                      setOpen(false); // 👈 close the sheet
                    }}
                    className={`px-3 py-2 rounded transition bg-transparent text-black !text-left justify-start shadow-none text-sm font-normal ${
                      router.pathname === link.href
                        ? "bg-primary-default text-white hover:bg-gray-700"
                        : "hover:bg-gray-700"
                    }`}
                  >
                    {link.label}
                  </Button>
                ))}
              </div>

              <div className="ml-auto flex items-center gap-4">
                <div className="relative">
                  <div
                    onClick={() => setShowSwitcher(!showSwitcher)}
                    className="px-4 py-2 text-sm text-[#92400E] bg-[#FEF3C7] rounded-full hover:bg-yellow-600 transition leading-none font-medium cursor-pointer"
                  >
                    Creator
                  </div>

                  {showSwitcher && (
                    <div
                      className="absolute left-0 mt-2 bg-white shadow-lg rounded-md px-2 py-3 z-10"
                      onClick={() => {
                        handleSwitchToWatcher();
                        setShowSwitcher(false);
                        setOpen(false);
                      }}
                    >
                      <p className="text-sm font-normal text-[#374151] cursor-pointer w-[170px] text-center">
                        Switch to Video Watcher
                      </p>
                    </div>
                  )}
                </div>

                {user ? (
                  <div className="flex items-center gap-3">
                    {/* <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center">
                      <Bell />
                    </div> */}

                    {/* <div className="w-8 h-8 bg-gray-700 rounded-full flex items-center justify-center text-sm">
                      {user.email?.charAt(0).toUpperCase()}
                    </div> */}

                    <div className="relative">
                      <Avatar
                        onClick={() => setShowUserMenu(!showUserMenu)}
                        className="w-8 h-8 cursor-pointer border border-white"
                      >
                        <AvatarImage
                          src={userData?.user_profile?.profile_picture}
                          alt={userData?.name}
                        />
                        <AvatarFallback className="capitalize">
                          {userData?.name?.[0] || "ABC"}
                        </AvatarFallback>
                      </Avatar>

                      {showUserMenu && (
                        <div className="absolute left-0 mt-2 w-60 bg-white shadow-lg rounded-lg p-1 z-50">
                          <div className="absolute bg-[#ff3a58] creator_card_bg w-full h-[50px] top-0 left-0 rounded-t-lg"></div>

                          <div className="flex flex-col justify-center items-center py-2 cursor-pointer border-b mb-2 pt-[25px]">
                            <Avatar
                              onClick={() => {
                                closeUserMenu();
                                setOpen(false);
                                router.push("/update-profile");
                              }}
                              className="h-[60px] w-[60px]"
                            >
                              <AvatarImage
                                src={userData?.user_profile?.profile_picture}
                                alt={userData?.name}
                              />
                              <AvatarFallback className="capitalize">
                                {userData?.name?.[0] || "abc"}
                              </AvatarFallback>
                            </Avatar>
                            <div className="text-[15px] mt-1 z-10 font-semibold text-black max-w-40 text-center line-clamp-1">
                              {userData?.name}
                            </div>
                            <div className="text-[12px] z-10 font-medium text-gray-700">
                              {userData?.email}
                            </div>
                          </div>

                          <Link
                            href="/update-profile"
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                            onClick={() => {
                              closeUserMenu();
                              setOpen(false);
                              router.push("/update-profile");
                            }}
                          >
                            My Profile
                          </Link>

                          <Link
                            href="/faq/creator"
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                            onClick={() => {
                              closeUserMenu();
                              setOpen(false);
                            }}
                          >
                            FAQs
                          </Link>

                          <Link
                            href="/terms-conditions"
                            className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                            onClick={() => {
                              closeUserMenu();
                              setOpen(false);
                            }}
                          >
                            Terms & Conditions
                          </Link>

                          <Link
                            href="/"
                            onClick={() => {
                              handleSignOut();
                              setOpen(false);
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
                  <Link
                    href="/auth/login"
                    className="text-sm underline hover:text-gray-400"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </SheetContent>
          )}
        </Sheet>

        <nav className="hidden lg:flex gap-6 justify-between w-full">
          {!isAuthRoute && (
            <>
              <div className="flex items-center gap-6">
                {navLinks.map((link, index) => (
                  <Button
                    key={index}
                    onClick={() => onNavLink(link.href)}
                    className={`px-3 py-2 rounded transition bg-transparent text-white text-sm font-normal ${
                      router.pathname === link.href
                        ? "bg-[#D71E3A47] text-white hover:bg-gray-700"
                        : "hover:bg-gray-700"
                    }`}
                  >
                    {link.label}
                  </Button>
                ))}
              </div>
              <div className="ml-auto flex items-center gap-4">
                <Button
                  onClick={() => {
                    router.push("/help-desk") // 👈 close the sheet
                  }}
                  className={`px-3 py-2 rounded transition !text-left justify-start shadow-none text-sm font-normal
                       bg-[#D71E3A47] text-white hover:bg-[#D71E3A47]
                      `}
                >
                  Help Desk
                </Button>
                <Popover
                  open={popoverOpenForSwitch}
                  onOpenChange={setPopoverOpenForSwitch}
                >
                  <PopoverTrigger asChild>
                    <div className="px-4 py-2 text-sm text-[#92400E] bg-[#FEF3C7] rounded-full hover:bg-yellow-600 transition leading-none font-medium cursor-pointer">
                      Creator
                    </div>
                  </PopoverTrigger>
                  <PopoverContent
                    align="end"
                    className="w-fit px-5 py-3 mt-1"
                    onClick={handleSwitchToWatcher}
                  >
                    <p className="text-sm font-normal text-[#374151] cursor-pointer">
                      Switch to Video Watcher
                    </p>
                  </PopoverContent>
                </Popover>

                {user ? (
                  <div className="flex items-center gap-3">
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
                                {/* <div className="w-9 h-9 rounded-[8px] bg-red-50 flex items-center justify-center group-hover:bg-red-100 transition-colors duration-200">
                                  <Bell className="w-5 h-5 text-red-400 group-hover:text-red-500 transition-colors duration-200" />
                                </div> */}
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
                          className="w-8 h-8 cursor-pointer border border-white"
                        >
                          <AvatarImage
                            src={userData?.user_profile?.profile_picture}
                            alt={userData?.name}
                          />
                          <AvatarFallback className="capitalize">
                            {userData?.name?.[0] || "ABC"}
                          </AvatarFallback>
                        </Avatar>
                      </PopoverTrigger>
                      <PopoverContent
                        align="end"
                        className="w-64 p-1 mt-1 relative"
                      >
                        <div className="absolute bg-[#ff3a58] creator_card_bg w-full h-[50px] -ml-1 -mt-1 rounded-t-lg"></div>
                        <div className="flex flex-col justify-center items-center py-2 cursor-pointer border-b mb-2">
                          <div className="flex flex-col w-full justify-center items-center">
                            <Avatar
                              onClick={() => {
                                closePopover();
                                router.push("/update-profile");
                              }}
                              className="h-[60px] w-[60px]"
                            >
                              <AvatarImage
                                src={userData?.user_profile?.profile_picture}
                                alt={userData?.name}
                              />
                              <AvatarFallback className="capitalize">
                                {userData?.name?.[0] || "abc"}
                              </AvatarFallback>
                            </Avatar>
                          </div>
                          <div className="text-[15px] mt-1 z-10 font-semibold text-black max-w-40 text-center line-clamp-1">
                            {userData?.name}
                          </div>
                          <div className="text-[12px] z-10 font-medium text-gray-700">
                            {userData?.email}
                          </div>
                        </div>

                        <Link
                          href="/update-profile"
                          className="block w-full text-left text-sm font-normal px-4 py-2 hover:bg-gray-100 rounded-md"
                          onClick={() => {
                            closePopover();
                            router.push("/update-profile");
                          }}
                        >
                          My Profile
                        </Link>
                        <Link
                          href="/faq/creator"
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
                ) : (
                  <Link
                    href="/auth/login"
                    className="text-sm underline hover:text-gray-400"
                  >
                    Sign In
                  </Link>
                )}
              </div>
            </>
          )}
        </nav>
        <SubscribeOta
          onSubscribeOta={showSubscriptionModal}
          onOpenChange={() => {
            router.push("/profile");
            setShowSubScriptionModal(false);
          }}
          onClose={() => setShowSubScriptionModal(false)}
        />
        <SetupStripeModal
          onSubscribeOta={showStripeSubscriptionModal}
          onOpenChange={() => setShowStripeSubScriptionModal(false)}
        />
      </header>
      <div className="sm:mt-16 mt-20"></div>
      <SwitchModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onConfirm={confirmSwitchToWatcher}
        accountType={ACCOUNT_TYPE?.CREATOR}
        isLoading={isLoading || accountTypeLoading}
      />
    </>
  );
};

export default Nav;
