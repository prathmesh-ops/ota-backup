import { Toaster } from "react-hot-toast";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SessionProvider } from "next-auth/react";
import { ReactElement, ReactNode, useEffect, useRef, useState } from "react";
import { NextPage } from "next";
import { AppProps } from "next/app";
import "../styles/globals.css";
import { AuthProvider } from "@/context/auth-context";
import { GlobalProvider } from "@/context/gloabl-context";
import { Flip, Slide, toast, ToastContainer } from "react-toastify";
import "tippy.js/dist/tippy.css"; // optional for styling
import LayoutWrapper from "@/components/LayoutWrapper"; // Import the new wrapper component
import { useRouter } from "next/router";
import Api from "@/services/ApiServices";
import { signOut } from "firebase/auth";
import { auth, firebaseApp } from "@/firebaseConfig";
import RouteGuard from "@/context/route-context";
import ScrollToTopOnRouteChange from "@/constants/utils/scrollToTOp";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Script from "next/script";
import { getMessaging, getToken, onMessage } from "firebase/messaging";
import { initializeApp } from "firebase/app";
import { Button } from "@/components/ui/button";
import { formatText } from "@/utils/text_utils";
import slugify from "@sindresorhus/slugify";
import * as gtag from "@/utils/gtag";
import LiveStreamEndedModal from "@/components/common/LiveStreamEndedModal";
import { listenForSyncMessages, MessageType } from "@/utils/broadcastChannel";

const queryClient = new QueryClient();

export type NextPageWithLayout<P = {}, IP = P> = NextPage<P, IP> & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

function MyApp({
  Component,
  pageProps: { session, ...pageProps },
}: AppPropsWithLayout) {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [modalContent, setModalContent] = useState<ReactNode | null>(null);
  const router = useRouter();
  const [userData, setUserData] = useState<any>(null);
  const [userRole, setUserRole] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [channelRefreshOnNotification, setChannelRefreshOnNotification] =
    useState(false);
  const notificationRef = useRef(null);
  const [, forceUpdate] = useState(false);

  // State for live stream ended notification
  const [liveStreamEndedData, setLiveStreamEndedData] = useState({
    isEnded: false,
    streamTitle: "",
    streamName: "",
    streamId: "",
  });
  const handleOpenModal = (content: ReactNode) => {
    setModalContent(content);
    setIsModalOpen(true);
  };
  const vapidPublickey = process.env.NEXT_PUBLIC_VAPID_KEY;
  // useEffect(() => {
  //   // Only run on client-side
  //   if (typeof window === "undefined") return;

  //   const storedUserInfo = localStorage.getItem("userInfo")
  //     ? JSON.parse(localStorage.getItem("userInfo") || "")
  //     : "";
  //   const storedUserType = localStorage.getItem("account_type")
  //     ? localStorage.getItem("account_type") || ""
  //     : null;

  //   if (storedUserInfo) {
  //     setUserData(storedUserInfo);
  //   }
  //   if (storedUserType) {
  //     setUserRole(storedUserType);
  //   }

  //   if (router.pathname == "/") {
  //     if (
  //       storedUserType &&
  //       storedUserType === ACCOUNT_TYPE?.CREATOR &&
  //       storedUserInfo
  //     ) {
  //       router.push("/video-creator-dashboard");
  //     } else {
  //       router.push("/");
  //     }
  //   }
  // }, [router.pathname]);

  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/firebase-messaging-sw.js")
        .then((registration) => {
          registration.update();
        })
        .catch((error) => {});
    }
  }, []);

  const firebaseMessagingInit = async () => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    if (!("Notification" in window)) {
      toast.error("Browser doesn't support notifications.");
    } else if (Notification.permission === "granted") {
      generateFCMToken();
    } else if (Notification.permission !== "denied") {
      try {
        const permission = await Notification.requestPermission();
        if (permission === "granted") {
          generateFCMToken();
        } else {
          toast.warning(
            "Please enable notifications in your browser settings to receive updates."
          );
          observePermissionChange();
        }
      } catch (error) {}
    } else {
      toast.warning(
        "Please enable notifications in your browser settings to receive updates."
      );

      observePermissionChange();
    }
  };
  const observePermissionChange = () => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    let permission = Notification.permission;
    const intervalId = setInterval(() => {
      if (Notification.permission !== permission) {
        permission = Notification.permission;

        if (permission === "granted") {
          generateFCMToken();
          clearInterval(intervalId);
        }
      }
    }, 1000);
  };

  const generateFCMToken = async () => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    const messaging = getMessaging(firebaseApp);

    try {
      const token = await getToken(messaging, {
        vapidKey: vapidPublickey,
      });

      const payload = {
        fcmToken: token,
        deviceType: 1,
      };

      await Api.fcmMessage(payload);
      localStorage.setItem("firebaseToken", token);

      fcmForeGroundMessageListen(messaging);
    } catch (error) {}
  };

  /* function subscribeTokenToTopic(token:any, topic:any) {
    fetch('https://iid.googleapis.com/iid/v1/'+token+'/rel/topics/'+topic, {
      method: 'POST',
      headers: new Headers({
        'Authorization': 'key=AAAAPCWdfuk:APA91bH0vA5gGaewcLh5pMmSD29Zil1lqCov6p83_xeVrVpoAjQLKyZOu5CoaKiRuJqbI3bbOFCI77U815C6ry1ftV95SLgFoy6A8b1gPXYghCl1YIQV7l_qwG78wW-YtqCwWl_UuNxW'
      })
    }).then(response => {
      if (response.status < 200 || response.status >= 400) {
        throw 'Error subscribing to topic: '+response.status + ' - ' + response.text();
      }

    }).catch(error => {

    })
  } */

  /*   useEffect(()=>{
      const user = JSON.parse(localStorage.getItem('user1Data') || '{}')
      const userId = user?.data?.userId
      setUserId(userId)
    },[]) */

  const fcmForeGroundMessageListen = (messaging: any) => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    onMessage(messaging, (payload) => {
      if (document.hidden) {
        // Save notification in ref when tab is inactive
        //@ts-ignore
        notificationRef.current = payload;
        updateNotificationState(payload);
      } else {
        // Update state immediately if tab is active
        updateNotificationState(payload);
      }

      payload?.data?.stream_id
        ? toast(
            <div className="flex flex-col gap-2">
              <div className="text-[#000] text-[16px] font-Bold capitalize">
                {payload.notification?.title || "New notification"}
              </div>
              <div className="text-[#000] text-[14px] font-semibold capitalize">
                {payload.notification?.body || "New notification"}
              </div>
            </div>,
            {
              position: "top-right",
              autoClose: 30000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              transition: Slide,
              onClick: () => {
                router.push(
                  {
                    pathname: `/live-video-stream/${slugify(
                      payload?.data?.stream_name as string,
                      payload?.data?.stream_id as any
                    )}`,
                    query: {
                      channel_id: payload?.data?.channel_id,
                      channel_name: payload?.data?.channel_name,
                      description: payload?.data?.channel_id,
                      // Add other relevant details as needed
                    },
                  },
                  `/live-video-stream/${slugify(
                    payload?.data?.stream_name as any,
                    payload?.data?.stream_id as any
                  )}`, // This is the URL that will be shown in the browser
                  { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                );
              },
            }
          )
        : payload?.data?.mux_status === "ready"
        ? toast(
            <div className="flex flex-col gap-2">
              <div className="text-[#000] text-[16px] font-Bold capitalize">
                {payload.notification?.title || "New notification"}
              </div>
              <div className="text-[#000] text-[14px] font-semibold capitalize">
                {payload.notification?.body || "New notification"}
              </div>
            </div>,
            {
              position: "top-right",
              autoClose: 30000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              transition: Slide,
              onClick: () => {
                if (router.asPath === "/channel/[id]") {
                  setChannelRefreshOnNotification(true);
                } else {
                  router.push(
                    {
                      pathname: `/channel/${slugify(
                        payload?.data?.channel_name as string,
                        payload?.data?.channel_id as any
                      )}`,
                      query: {
                        channel_id: payload?.data?.channel_id,
                        channel_name: payload?.data?.channel_name,
                        description: payload?.data?.channel_id,
                        // Add other relevant details as needed
                      },
                    },
                    `/channel/${slugify(
                      payload?.data?.channel_name as string,
                      payload?.data?.channel_id as any
                    )}`, // This is the URL that will be shown in the browser
                    { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                  );
                }
              },
            }
          )
        : payload?.data?.mux_status === "errored"
        ? toast.error(
            <div className="flex flex-col gap-2">
              <div className="text-[#000] text-[16px] font-Bold">
                {payload.notification?.title || "New notification"}
              </div>
              <div className="text-[#000] text-[14px] font-semibold">
                {payload.notification?.body || "New notification"}
              </div>
            </div>,
            {
              position: "top-right",
              autoClose: 30000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              transition: Slide,
              onClick: () => {
                if (router.asPath === "/channel/[id]") {
                  setChannelRefreshOnNotification(true);
                } else {
                  router.push(
                    {
                      pathname: `/channel/${slugify(
                        payload?.data?.channel_name as string,
                        payload?.data?.channel_id as any
                      )}`,
                      query: {
                        channel_id: payload?.data?.channel_id,
                        channel_name: payload?.data?.channel_name,
                        description: payload?.data?.channel_id,
                        // Add other relevant details as needed
                      },
                    },
                    `/channel/${slugify(
                      payload?.data?.channel_name as string,
                      payload?.data?.channel_id as any
                    )}`, // This is the URL that will be shown in the browser
                    { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                  );
                }
              },
            }
          )
        : toast.warn(
            <div className="flex flex-col gap-2">
              <div className="text-[#000] text-[16px] font-Bold capitalize">
                {payload.notification?.title || "New notification"}
              </div>
              <div className="text-[#000] text-[14px] font-semibold capitalize">
                {payload.notification?.body || "New notification"}
              </div>
            </div>,
            {
              position: "top-right",
              autoClose: 30000,
              hideProgressBar: false,
              closeOnClick: true,
              pauseOnHover: true,
              draggable: true,
              transition: Slide,
              onClick: () => {
                if (router.asPath === "/channel/[id]") {
                  setChannelRefreshOnNotification(true);
                } else {
                  router.push(
                    {
                      pathname: `/channel/${slugify(
                        payload?.data?.channel_name as string,
                        payload?.data?.channel_id as any
                      )}`,
                      query: {
                        channel_id: payload?.data?.channel_id,
                        channel_name: payload?.data?.channel_name,
                        description: payload?.data?.channel_id,
                        // Add other relevant details as needed
                      },
                    },
                    `/channel/${slugify(
                      payload?.data?.channel_name as string,
                      payload?.data?.channel_id as any
                    )}`, // This is the URL that will be shown in the browser
                    { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                  );
                }
              },
            }
          );

      //setNewItem(payload?.notification?.body)
    });
  };

  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    firebaseMessagingInit();
  }, []);

  // useEffect(()=>{
  //   const storedUserType = typeof window !== "undefined" && localStorage.getItem("account_type")
  //   ? localStorage.getItem("account_type") || ""
  //   : null

  //       if(storedUserType==ACCOUNT_TYPE?.CREATOR){
  //     router.push("/video-creator-dashboard")
  //   }else{
  //     router.push("/")

  //   }

  // },[])
  const handleCloseModal = () => {
    setModalContent(null);
    setIsModalOpen(false);
  };

  const setProfileInfo = async () => {
    const userInfo = await Api.authenticateUser();
    if (userInfo.status !== true) {
      localStorage.clear();
      await signOut(auth);
      router.push("/");

      return;
    } else {
      const updatedUserDataFfter = {
        ...userInfo.data,
      };
      localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
    }
  };

  // useEffect(()=>{
  //   // setProfileInfo()
  // },[])
  // useEffect(() => {
  //   const handleRouteChange = () => {
  //     window.scrollTo(0, 0);
  //   };

  //   router.events.on('routeChangeComplete', handleRouteChange);

  //   return () => {
  //     router.events.off('routeChangeComplete', handleRouteChange);
  //   };
  // }, [router.pathname]);
  const updateNotificationState = (payload: any) => {
    if (
      payload?.data?.mux_status === "ready" ||
      payload?.data?.mux_status === "errored"
    ) {
      setChannelRefreshOnNotification(true);
    } else if (payload?.data?.type === "live_stream_ended") {
      // Handle live stream ended notification
      setLiveStreamEndedData({
        isEnded: true,
        streamTitle:
          payload?.data?.stream_title || payload?.notification?.title,
        streamName: payload?.data?.stream_name,
        streamId: payload?.data?.stream_id,
      });
      setChannelRefreshOnNotification(false);
    } else {
      setChannelRefreshOnNotification(false);
    }
  };

  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    const handleVisibilityChange = () => {
      if (!document.hidden && notificationRef.current) {
        // Process the notification when the user returns
        updateNotificationState(notificationRef.current);
        notificationRef.current = null; // Clear the stored notification
        forceUpdate((prev) => !prev); // Force re-render
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, []);

  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", (event) => {
        if (event.data?.type === "BACKGROUND_NOTIFICATION_PD_DADA") {
          updateNotificationState(event.data?.payload);
        }
      });
    }
  }, []);

  // Track page views with Google Analytics
  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    const handleRouteChange = (url: string) => {
      gtag.pageview(url);
    };

    router.events.on("routeChangeComplete", handleRouteChange);

    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router.events]);

  // Listen for sync messages from other tabs
  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    let reloadTimeout: NodeJS.Timeout | null = null;

    // Set up listener for sync messages with specific message type handling
    const cleanupListener = listenForSyncMessages((messageType) => {
      // Skip reloading during email verification flow

      if (
        router.pathname.includes("/auth/verify-email") ||
        router.pathname.includes("/auth/email-action")
      ) {
        return;
      }

      // Clear any existing timeout to prevent multiple rapid reloads
      if (reloadTimeout) {
        clearTimeout(reloadTimeout);
      }

      // Debounce the reload to handle multiple rapid messages
      reloadTimeout = setTimeout(() => {

        // Handle different message types
        switch (messageType) {
          case MessageType.ACCOUNT_TYPE_CHANGED:
          case MessageType.USER_LOGGED_OUT:
          case MessageType.USER_LOGGED_IN:
          default:
            // For all message types, reload the page
            window.location.reload();
            break;
        }
      }, 100); // 100ms debounce
    });

    // Clean up the listener when the component unmounts
    return () => {
      if (reloadTimeout) {
        clearTimeout(reloadTimeout);
      }
      cleanupListener();
    };
  }, []);

  // Import ACCOUNT_TYPE for checking account type
  const {
    ACCOUNT_TYPE,
    getAccountType,
  } = require("@/constants/utils/apiUtils");

  // Function to check if we should show the live stream ended modal
  const shouldShowLiveStreamEndedModal = () => {
    if (!liveStreamEndedData.isEnded) return false;

    // Only show for users with account_type "watcher"
    const accountType = getAccountType();
    return accountType === ACCOUNT_TYPE.WATCHER;
  };

  // Function to handle closing the live stream ended modal
  const handleCloseLiveStreamEndedModal = () => {
    setLiveStreamEndedData({
      isEnded: false,
      streamTitle: "",
      streamName: "",
      streamId: "",
    });
  };

  return (
    <>
      {/* Google Analytics */}
      <Script
        strategy="afterInteractive"
        src={`https://www.googletagmanager.com/gtag/js?id=${gtag.GA_MEASUREMENT_ID}`}
      />
      <Script
        id="gtag-init"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: `
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${gtag.GA_MEASUREMENT_ID}', {
              page_path: window.location.pathname,
            });
          `,
        }}
      />

      {/* Mux Player */}
      <Script
        src="https://cdn.jsdelivr.net/npm/@mux/mux-player"
        strategy="afterInteractive"
      />

      {/* Live Stream Ended Modal */}
      {shouldShowLiveStreamEndedModal() && (
        <LiveStreamEndedModal
          isOpen={true}
          onClose={handleCloseLiveStreamEndedModal}
          streamTitle={liveStreamEndedData.streamTitle}
          streamName={liveStreamEndedData.streamName}
        />
      )}

      <QueryClientProvider client={queryClient}>
        <GlobalProvider
          channelRefreshOnNotification={channelRefreshOnNotification}
        >
          <AuthProvider>
            <RouteGuard>
              <LayoutWrapper
                isModalOpen={isModalOpen}
                modalContent={modalContent}
                handleOpenModal={handleOpenModal}
                handleCloseModal={handleCloseModal}
              >
                <Component
                  {...pageProps}
                  handleOpenModal={handleOpenModal}
                  handleCloseModal={handleCloseModal}
                />
              </LayoutWrapper>
            </RouteGuard>
          </AuthProvider>
        </GlobalProvider>
        <div>
          <Toaster />
        </div>
        <ToastContainer />
      </QueryClientProvider>
    </>
  );
}

export default MyApp;
