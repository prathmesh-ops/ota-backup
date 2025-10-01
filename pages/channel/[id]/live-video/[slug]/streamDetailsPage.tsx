//@ts-nocheck
import React, {
  ReactNode,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import Head from "next/head";
import { useRouter } from "next/router";
import { withPrivate } from "@/utils/routeProtect";
import Api from "@/services/ApiServices";
import { useParams } from "next/navigation";
import CourseHeader from "./courseHeader";
import { useGlobal } from "@/context/gloabl-context";
import Comments from "./comments";
import Loader from "@/components/common/Loader";
import VideoDetailLoader from "@/components/skelton_loader/VideoDetailLoader";
import { VideoPurchaseModal } from "@/components/channel/BuyVideo";
import { Button } from "@/components/ui/button";
import { Copy, Send, Clock } from "lucide-react";
import { SocialShare } from "@/components/social_share/SocialLink";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { toast } from "react-toastify";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import HorizontalVideoCard from "@/components/cards-layout/HorizontalVideoCard";
import useAccessTypeVideos from "@/customHooks/useAccessTypeVideos";
import { MembershipModal } from "@/components/channel/BuyMembership";
import DynamicHTML from "@/components/channel/dynamicHtml";
import VideoPlayerDetails from "@/components/common/VideoPlayerDetails";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import DocumentsList from "@/pages/channel/[id]/video/[slug]/documentsList";
import { useStreamListener } from "@/customHooks/useStreamListener";
import dynamic from "next/dynamic";
import { io, Socket } from "socket.io-client";
import MuxPlayer from "@mux/mux-player-react";
import { extractIdFromSlug, slugify } from "@/utils/text_utils";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Dynamically import socket.io-client to avoid SSR issues
// const io = typeof window !== "undefined"
//   ? require("socket.io-client").io
//   : null;

// Dynamically import the video player component to avoid hydration issues
const DynamicVideoPlayer = dynamic(
  () => import("@/components/DynamicVideoPlayer"),
  { ssr: false }
);

const SAMPLE_COMMENTS = [
  {
    id: 1,
    author: "John Smith",
    content:
      "This was incredibly helpful! The economic insights really helped me understand the market better.",
    timestamp: "2 days ago",
  },
  {
    id: 2,
    author: "Sarah Johnson",
    content:
      "Great explanation of the current market trends. Looking forward to more updates!",
    timestamp: "1 day ago",
  },
  {
    id: 3,
    author: "Michael Brown",
    content:
      "The Q4 predictions were spot on. This really helps with planning our strategy.",
    timestamp: "5 hours ago",
  },
];
interface ChannelDetailProps {
  handleOpenModal: (content: ReactNode) => void;
  handleCloseModal: () => void;
}
const StreamDetailsPage = ({
  handleOpenModal,
  handleCloseModal,
}: ChannelDetailProps) => {
  const [videoIdData, setVideoIdData] = useState<any>("");
  const [videoDetails, setVideoDetails] = useState<any>({});
  const { refreshChannel, liveData } = useGlobal();
  const [loading, setLoading] = useState<boolean>(false);
  const [isDialogOpenMembership, setIsDialogOpenMembership] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const router = useRouter();
  const { slug, streamkey, id } = router.query;
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [channelId, setChannelId] = useState<any>(null);
  const [freePage, setFreePage] = useState(1);
  const [channel, setChannel] = useState(null);
  const [isLive, setIsLive] = useState(false);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const socketRef = useRef<Socket | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const [playbackId, setPlaybackId] = useState("");
  const [account_type, setAccountType] = useState("");
  const [userData, setUserData] = useState(null);

  // Load user data on client-side only
  useEffect(() => {
    if (typeof window === "undefined") return;

    const storedAccountType = localStorage.getItem("account_type") || "";
    const storedUserData = localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";

    setAccountType(storedAccountType);
    setUserData(storedUserData);

    // Set streamKey from router query if available
    if (router.query.streamkey) {
      setStreamKey(router.query.streamkey as string);
    }
  }, [router.query.streamkey]);
  const [streamKey, setStreamKey] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [media, setMedia] = useState(null);
  const [socket, setSocket] = useState(null);
  const [mediaRecorder, setMediaRecorder] = useState(null);
  const [clientId, setClientId] = useState("");
  const [streamUrl, setStreamUrl] = useState("");
  const videoRef = useRef(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [debugIntervalId, setDebugIntervalId] = useState<NodeJS.Timeout | null>(
    null
  );
  const [streamStartDate, setStreamStartDate] = useState<string>("");
  const [streamStartTime, setStreamStartTime] = useState<string>("");
  const [streamDuration, setStreamDuration] = useState<number>(0);
  const [remainingTime, setRemainingTime] = useState<number>(0);
  const [countdownIntervalId, setCountdownIntervalId] = useState<any>(null);
  const [mediaAccessGranted, setMediaAccessGranted] = useState<boolean>(false);
  const pipVideoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    setLoading(true);
    const fetchData = async () => {
      if (
        account_type === ACCOUNT_TYPE?.CREATOR ||
        account_type === ACCOUNT_TYPE?.WATCHER
      ) {
        const response = await Api.getLiveSTreamDetails(
          extractIdFromSlug(slug)
        );
        setVideoDetails(response.data);
        setLoading(false);
      }
    };
    if (slug) {
      fetchData();
    }
  }, [slug, refreshChannel, account_type]);
  // Initialize socket connection and load saved stream key
  useEffect(() => {
    // Only run on client-side
    // if (typeof window === "undefined" || !io) return;

    // try {
    const newSocket: any = io("https://stream.ontrackagent.com");

    newSocket.on("connect", () => {
      setClientId(newSocket.id);
    });

    newSocket.on("disconnect", () => {
      if (mediaRecorder && isStreaming) {
        mediaRecorder.stop();
        setIsStreaming(false);
      }
    });

    setSocket(newSocket);

    // Cleanup on component unmount
    return () => {
      if (mediaRecorder && isStreaming) {
        mediaRecorder.stop();
        if (newSocket.connected) {
          newSocket.emit("stopStream");
          newSocket.disconnect();
        }
      }
      newSocket.disconnect();
    };
    // } catch (error) {

    // }
  }, [streamKey]);

  // Get user media on component mount
  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    const getMedia = async () => {
      try {
        // if (!navigator.mediaDevices) {

        //   setMediaAccessGranted(false);
        //   return;
        // }

        const userMedia = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true,
        });

        setMedia(userMedia);
        setMediaAccessGranted(true); // Set media access granted to true

        if (videoRef.current) {
          videoRef.current.srcObject = userMedia;
        }
      } catch (error) {

        setMediaAccessGranted(false);
        toast.error(
          "Please allow access to camera and microphone to start streaming"
        );
      }
    };

    getMedia();

    // Cleanup on component unmount
    return () => {
      if (media) {
        media.getTracks().forEach((track) => track.stop());
      }
    };
  }, [streamKey]);
  const fetchChannelDataCreator = async () => {
    try {
      const response = await Api.getChannelDetailsByIdForCreator(
        Number(videoDetails?.channel_id)
      );
      if (response.status == true) {
        setChannel(response.data);
        setLoading(false);
      }
    } catch (error) {

    }
  };
  // Function to ensure socket connection
  const ensureSocketConnection = () => {
    // Only run on client-side
    // if (typeof window === "undefined" || !io) {

    //   return null;
    // }

    if (!socket || !socket.connected) {
      // try {
      const newSocket = io("https://stream.ontrackagent.com");

      // Add event listeners for debugging
      newSocket.on("connect", () => {});

      newSocket.on("error", (error) => {

        toast.error("Stream connection error. Please try again.");
      });

      newSocket.on("streamStarted", () => {
        toast.success("Stream confirmed by server");
      });

      setSocket(newSocket);
      return newSocket;
      // } catch (error) {

      //   return null;
      // }
    }
    return socket;
  };

  // Generate a unique stream key if user wants
  const generateUniqueKey = () => {
    const randomKey =
      Math.random().toString(36).substring(2, 15) +
      Math.random().toString(36).substring(2, 15) +
      Date.now().toString(36);
    setStreamKey(randomKey);

    // Store the stream key in localStorage for persistence
    try {
      localStorage.setItem("ota_stream_key", randomKey);
    } catch (e) {

    }
  };
  const updateTime = async (start: boolean, duration?: number) => {
    const now = new Date();

    // Format date: YYYY-MM-DD
    const date = now.toISOString().split("T")[0];

    // Format time: HH:mm:ss
    const time = now.toTimeString().split(" ")[0];

    // Create different payloads based on whether we're starting or ending the stream
    let payload;

    if (start) {
      // When starting a livestream, send all parameters
      payload = {
        id: extractIdFromSlug(slug),
        start_date: date,
        start_time: time,
        livestream_duration: duration || 30,
        planned_duration: duration || 30,
        status: "started"
      };
    } else {
      // When ending a livestream, send only id, end_date, end_time, and status
      payload = {
        id: extractIdFromSlug(slug),
        end_date: date,
        end_time: time,
        status: "end"
      };
    }

    try {
      const response = await Api.updateTimeForLiveVideo(payload);

      // If starting stream, save start time and duration to localStorage
      if (start && duration) {
        localStorage.setItem("stream_start_date", date);
        localStorage.setItem("stream_start_time", time);
        localStorage.setItem("stream_duration", duration.toString());

        // Update state variables
        setStreamStartDate(date);
        setStreamStartTime(time);
        setStreamDuration(duration);

        // Calculate end time and set up countdown only if we don't already have an interval
        if (!countdownIntervalId) {
          setupStreamCountdown(date, time, duration);
        }
      }
    } catch (err) {
      console.error("Error updating livestream time:", err);
    }
  };

  // Function to calculate remaining time in minutes
  const calculateRemainingTime = useCallback(
    (startDate: string, startTime: string, durationMinutes: number) => {
      const startDateTime = new Date(`${startDate}T${startTime}`);
      const endDateTime = new Date(
        startDateTime.getTime() + durationMinutes * 60 * 1000
      );
      const now = new Date();

      // Calculate remaining time in milliseconds
      const remainingMs = endDateTime.getTime() - now.getTime();

      // Convert to minutes and return (rounded down)
      return Math.max(0, Math.floor(remainingMs / (60 * 1000)));
    },
    []
  );

  // Function to set up countdown timer
  const setupStreamCountdown = useCallback(
    (startDate: string, startTime: string, durationMinutes: number) => {
      // Clear any existing interval
      if (countdownIntervalId) {
        clearInterval(countdownIntervalId);
      }

      // Calculate initial remaining time
      const initialRemainingTime = calculateRemainingTime(
        startDate,
        startTime,
        durationMinutes
      );
      setRemainingTime(initialRemainingTime);

      // Set up interval to check remaining time every minute
      const intervalId = setInterval(() => {
        const remaining = calculateRemainingTime(
          startDate,
          startTime,
          durationMinutes
        );
        setRemainingTime(remaining);

        // Show toast notifications at 5, 4, 3, 2, 1 minutes remaining
        if (remaining <= 5 && remaining > 0) {
          toast.info(
            `Your live streaming will end in ${remaining} minute${
              remaining !== 1 ? "s" : ""
            }`
          );
        }

        // Auto stop streaming when time is up
        if (remaining <= 0) {
          toast.info("Your live streaming time has ended");
          stopStreaming();
          router.push(
            {
              pathname: `/channel/${id}`,
              query: {
                channel_id: videoDetails?.channel_id,
                channel_name: videoDetails?.channel_name,
              },
            },
            `/channel/${id}`, // This is the URL that will be shown in the browser
            { shallow: true }
          );
        }
      }, 60000); // Check every minute

      setCountdownIntervalId(intervalId);

      return () => {
        clearInterval(intervalId);
      };
    },
    [
      calculateRemainingTime,
      id,
      router,
      videoDetails?.channel_id,
      videoDetails?.channel_name,
    ]
  );
  const sendNotificationLiveStream = async () => {
    try {
      const response = await Api.sendNotificationLiveStream(streamKey);
    } catch (err) {

    }
  };

  // Start streaming function
  const startStreaming = () => {
    // Only run on client-side
    // if (typeof window === "undefined" || !navigator.mediaDevices) {

    //   return;
    // }

    // Check if media access is granted
    if (!mediaAccessGranted) {
      toast.error(
        "Please allow access to camera and microphone to start streaming"
      );

      // Try to request media access again
      navigator.mediaDevices
        .getUserMedia({ audio: true, video: true })
        .then((userMedia) => {
          setMedia(userMedia);
          setMediaAccessGranted(true);
          if (videoRef.current) {
            videoRef.current.srcObject = userMedia;
          }
          toast.info(
            "Camera and microphone access granted. You can now start streaming."
          );
        })
        .catch((error) => {

          toast.error(
            "Unable to access camera and microphone. Please check your browser settings."
          );
        });

      return;
    }

    if (!streamKey?.trim()) {
      alert("Please enter a valid stream key");
      return;
    }

    // First try to get duration from localStorage (set by LiveVideoPopup)
    const savedDuration = localStorage.getItem("stream_selected_duration");

    // If not found in localStorage, try to get from videoDetails
    const duration = savedDuration
      ? parseInt(savedDuration)
      : videoDetails?.duration
      ? parseInt(videoDetails.duration)
      : 30;

    // Validate duration
    if (isNaN(duration) || duration < 5 || duration > 200) {

      // Use default duration of 30 minutes if invalid
      updateTime(true, 30).then(() => {
        sendNotificationLiveStream();
      });
    } else {
      // Update time with valid duration
      updateTime(true, duration).then(() => {
        sendNotificationLiveStream();
      });
    }

    const currentSocket = ensureSocketConnection();

    // Send the stream key to the server
    currentSocket.emit("streamKey", streamKey);

    // Set stream URL (this would be the URL where viewers can watch the stream)
    setStreamUrl(`https://stream.mux.com/${streamKey}.m3u8`);

    const recorder = new MediaRecorder(media, {
      audioBitsPerSecond: 128000,
      videoBitsPerSecond: 2500000,
      framerate: 25,
    });

    recorder.ondataavailable = (event) => {
      if (currentSocket.connected) {
        currentSocket.emit("binarystream", event.data);
      } else {

        ensureSocketConnection();
      }
    };

    recorder.start(25);
    setMediaRecorder(recorder);
    setCameraStream(recorder);
    setIsStreaming(true);

    // Show confirmation toast
    toast.success(`Stream started with ${duration} minute duration`);
  };

  // Stop streaming function
  const stopStreaming = () => {
    // If we're not streaming, no need to do anything
    if (!isStreaming) {

      return;
    }



    // Update end time in the backend
    updateTime(false);

    try {
      // Clear any debug interval
      if (debugIntervalId) {

        clearInterval(debugIntervalId);
        setDebugIntervalId(null);
      }

      // Clear countdown interval
      if (countdownIntervalId) {

        clearInterval(countdownIntervalId);
        setCountdownIntervalId(null);
      } else {
        // Just to be safe, clear any potential interval that might be running
        const savedStartDate = localStorage.getItem("stream_start_date");
        const savedStartTime = localStorage.getItem("stream_start_time");
        const savedDuration = localStorage.getItem("stream_duration");

        if (savedStartDate && savedStartTime && savedDuration) {
          // This is a safety measure to ensure we don't have any lingering intervals
        }
      }

      // Stop MediaRecorder if it exists
      if (mediaRecorder) {

        try {
          if (mediaRecorder.state !== "inactive") {
            mediaRecorder.stop();
          }
        } catch (e) {

        }
        setMediaRecorder(null);
      }

      // Stop all media tracks
      if (media) {

        media.getTracks().forEach((track) => {
          try {

            track.stop();
          } catch (e) {

          }
        });
        setMedia(null);
      }

      // Stop camera stream if separate
      if (cameraStream && cameraStream !== media) {

        try {
          cameraStream.getTracks().forEach((track) => {
            track.stop();
          });
        } catch (e) {

        }
        setCameraStream(null);
      }

      // Clear video elements
      if (videoRef.current) {

        try {
          videoRef.current.srcObject = null;
          videoRef.current.load(); // Force reload
        } catch (e) {

        }
      }

      if (pipVideoRef.current) {

        try {
          pipVideoRef.current.srcObject = null;
          pipVideoRef.current.load(); // Force reload
        } catch (e) {

        }
      }

      // Notify server about stream ending
      if (socket?.connected) {

        try {
          socket.emit("stopStream", { streamKey });
        } catch (e) {

        }
      }

      // Clear localStorage stream data
      try {
        localStorage.removeItem("stream_start_date");
        localStorage.removeItem("stream_start_time");
        localStorage.removeItem("stream_duration");
        localStorage.removeItem("stream_selected_duration");
      } catch (e) {

      }

      // Reset state
      setIsStreaming(false);
      setIsScreenSharing(false);
      setStreamUrl("");
      setStreamStartDate("");
      setStreamStartTime("");
      setStreamDuration(0);
      setRemainingTime(0);

      toast.success("Streaming stopped successfully");
    } catch (error) {

      toast.error(
        "Error stopping stream: " + (error.message || "Unknown error")
      );

      // Reset state even in case of error
      setIsStreaming(false);
      setIsScreenSharing(false);
    }
  };

  const handleCopy = async (value: any) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success("Stream link copied to clipboard successfully!");

      // Create a temporary element to show visual feedback
      const button = document.querySelector(".copy-button");
      if (button) {
        const originalContent = button.innerHTML;
        button.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

        // Reset after animation
        setTimeout(() => {
          button.innerHTML = originalContent;
        }, 2000);
      }
    } catch (err) {

      toast.error("Failed to copy link. Please try again.");
    }
  };

  const handleShare = (e) => {
    e.stopPropagation();
    setIsShareOpen(true);
  };
  useEffect(() => {
    fetchChannelDataCreator();
    if (
      videoDetails?.access_type === "membership" &&
      !account_type &&
      !userData &&
      !videoDetails?.is_purchased
    ) {
      setShowAuthModal(true);
    } else if (
      account_type &&
      videoDetails?.access_type === "exclusive" &&
      userData &&
      !videoDetails?.is_purchased
    ) {
      setIsDialogOpenMembership(true);
    }
  }, [videoDetails, account_type]);
  // Update PiP video when screen sharing or camera stream changes
  useEffect(() => {
    if (isScreenSharing && pipVideoRef.current && cameraStream) {
      pipVideoRef.current.srcObject = cameraStream;
    }
  }, [isScreenSharing, cameraStream]);
  useEffect(() => {
    if (videoRef.current && media) {
      videoRef.current.srcObject = media;
    }
  }, [media]);

  // Check for existing stream data in localStorage on component mount
  useEffect(() => {
    if (isStreaming) {
      // Only check if we're already streaming
      const savedStartDate = localStorage.getItem("stream_start_date");
      const savedStartTime = localStorage.getItem("stream_start_time");
      const savedDuration = localStorage.getItem("stream_duration");

      if (savedStartDate && savedStartTime && savedDuration) {
        const duration = parseInt(savedDuration);
        if (!isNaN(duration)) {
          setStreamStartDate(savedStartDate);
          setStreamStartTime(savedStartTime);
          setStreamDuration(duration);

          // Set up countdown based on saved data
          // We need to check if we already have an interval running
          if (!countdownIntervalId) {
            setupStreamCountdown(savedStartDate, savedStartTime, duration);
          }
        }
      }
    }
  }, [isStreaming, setupStreamCountdown, countdownIntervalId]);

  // Set stream duration from videoDetails when it changes
  useEffect(() => {
    // First check if we have a duration in localStorage (from LiveVideoPopup)
    const savedDuration = localStorage.getItem("stream_selected_duration");

    if (savedDuration) {
      const duration = parseInt(savedDuration);
      if (!isNaN(duration) && duration > 0) {
        setStreamDuration(duration);
        return; // Don't override with videoDetails if we have a value from localStorage
      }
    }

    // Fall back to videoDetails if no localStorage value
    if (videoDetails?.duration) {
      const duration = parseInt(videoDetails.duration);
      if (!isNaN(duration) && duration > 0) {
        setStreamDuration(duration);
      }
    }
  }, [videoDetails]);

  useEffect(() => {
    if (pipVideoRef.current && cameraStream instanceof MediaStream) {
      pipVideoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  // Add event listener for route changes to stop streaming when navigating away
  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    // Function to handle route change start
    const handleRouteChangeStart = (url: string) => {
      // Only stop streaming if we're currently streaming
      if (isStreaming) {

        toast.info("Ending live stream due to navigation");
        stopStreaming();
      }
    };

    // Add event listener for route change
    router.events.on('routeChangeStart', handleRouteChangeStart);

    // Clean up event listener
    return () => {
      router.events.off('routeChangeStart', handleRouteChangeStart);
    };
  }, [router.events, isStreaming, stopStreaming]);

  // We're removing the beforeunload event listener as it can trigger when switching windows
  // Instead, we'll use the visibilitychange event to detect when the page is actually hidden
  // This is more reliable and won't interfere with multiple windows
  useEffect(() => {
    // Only run on client-side
    if (typeof window === "undefined") return;

    // We don't need to do anything special when the user switches tabs or windows
    // The stream should continue running even when the page is not visible

    // We'll keep the routeChangeStart event listener above to handle navigation within the app
    // This ensures the stream ends only when the user actually navigates away from the page
  }, []);

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/live-streams/${slugify(
    videoDetails?.title,
    videoDetails?.id
  )}`; // Replace with your actual URL
  const name = videoDetails?.title || "Video Title";
  const thumbnail_url =
    videoDetails?.thumbnail_url || "https://via.placeholder.com/100";
  return loading ? (
    <Loader />
  ) : (
    <>
      <div>
        <div className="my-4">
          <CourseHeader
            title={videoDetails?.title}
            duration={videoDetails.duration}
            views={videoDetails.views}
            rating={4.6}
            totalRatings={1123}
            videoDetails={videoDetails}
            handleOpenModal={handleOpenModal}
            handleCloseModal={handleCloseModal}
            account_type={account_type}
            onOpenChange={() => {
              if (account_type) {
                setIsDialogOpenMembership(!isDialogOpenMembership);
              } else {
                setShowAuthModal(true);
              }
            }}
            handleShare={handleShare}
            isStreaming={isStreaming}
            stopStreaming={stopStreaming}
          />
        </div>
        <div className="flex items-center gap-2 mb-4 text-white w-full">
          <div className="w-32 font-medium">Live Stream Link</div>
          <div className="flex-1 max-w-2xl relative">
            <Input
              className="pr-12 bg-gray-800 border-gray-700 text-white"
              value={`${BaseUrl}/channel/${id}/live-video-stream/${slugify(
                videoDetails?.title,
                videoDetails?.id
              )}`}
              readOnly
            />
            <Button
              variant="ghost"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 p-0 copy-button"
              onClick={() =>
                handleCopy(
                  `${BaseUrl}/channel/${id}/live-video-stream/${slugify(
                    videoDetails?.title,
                    videoDetails?.id
                  )}`
                )
              }
              disabled={!isStreaming}
              title={
                isStreaming
                  ? "Copy stream URL"
                  : "Start streaming to enable copying"
              }
            >
              <Copy
                className={`h-4 w-4 ${
                  isStreaming ? "text-green-500" : "text-gray-400"
                }`}
              />
            </Button>
          </div>
          {isStreaming && (
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded-md">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-xs font-medium">LIVE</span>
              </div>
              {remainingTime > 0 && (
                <div className="flex items-center gap-1 bg-gray-700 text-white px-2 py-1 rounded-md">
                  <Clock className="w-3 h-3" />
                  <span className="text-xs font-medium">
                    {remainingTime} min remaining
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="bg-white rounded-[8px] overflow-hidden w-full">
          <div className="container w-full space-y-8">
            <div className="flex flex-row relative">
              <div className="w-full p-7">
                {/* <VideoPlayerDetails
                    videoId={streamData?.playbackId}
                    poster={videoDetails.mux_gif_url}
                    videoDetails={playbackId}
                    onOpenChange={() => {
                      if (account_type) {
                        setIsDialogOpenMembership(!isDialogOpenMembership);
                      } else {
                        setShowAuthModal(true);
                      }

                    }}
                  /> */}
                <div className="relative" style={{ marginTop: 20 }}>
                  <div
                    className={cn(
                      "relative rounded-md overflow-hidden bg-slate-100 w-full h-full min-h-[400px]"
                    )}
                  >
                    {/* Main video element: always rendered */}
                    {typeof window !== 'undefined' && (
                      <DynamicVideoPlayer
                        stream={media}
                        autoPlay={true}
                        muted={!isScreenSharing}
                        className="w-full h-full object-cover"
                      />
                    )}

                    {/* PiP camera feed when screen sharing */}
                    {/* {isScreenSharing && cameraStream && (
                      <div className="absolute bottom-4 right-4 w-48 h-36 shadow-md border-2 border-white z-30 rounded-md overflow-hidden">
                        <video
                          ref={pipVideoRef}
                          autoPlay
                          muted
                          playsInline
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-1 left-1 bg-red-500 text-white text-xs px-1 rounded">
                          Camera
                        </div>
                        <div
                          className="absolute bottom-1 left-1 right-1 bg-black bg-opacity-70 text-white text-xs p-1 rounded text-center cursor-pointer hover:bg-opacity-90"
                          onClick={() => switchToCamera()}
                        >
                          Switch to Camera Only
                        </div>
                      </div>
                    )} */}

                    {/* Status indicator for screen sharing */}
                    {/* {isScreenSharing && (
                      <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-2 rounded-md shadow-md z-30">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          <span className="font-medium">
                            Screen Sharing Active
                          </span>
                        </div>
                      </div>
                    )} */}

                    {/* Status indicator for camera mode */}
                    {isStreaming && !isScreenSharing && (
                      <div className="absolute top-4 left-4 bg-green-500 text-white px-3 py-2 rounded-md shadow-md z-30">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                          <span className="font-medium">
                            Camera Mode Active
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Stream timer display */}
                    {isStreaming && remainingTime > 0 && (
                      <div className="absolute top-4 right-4 bg-gray-800 bg-opacity-80 text-white px-4 py-3 rounded-md shadow-md z-30">
                        <div className="flex flex-col items-center gap-1">
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-red-400" />
                            <span className="font-medium text-lg">
                              {remainingTime} min remaining
                            </span>
                          </div>
                          {streamDuration > 0 && (
                            <div className="w-full bg-gray-700 rounded-full h-2 mt-1">
                              <div
                                className="bg-red-500 h-2 rounded-full"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    Math.max(
                                      0,
                                      (remainingTime / streamDuration) * 100
                                    )
                                  )}%`,
                                }}
                              ></div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* {!isStreaming && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
                        <div className="text-center p-4 rounded-md">
                          <p className="text-white text-lg font-medium">
                            Start streaming to begin your broadcast
                          </p>
                        </div>
                      </div>
                    )} */}
                  </div>

                  {!isStreaming && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black bg-opacity-60">
                      <div className="mb-4 text-white text-center">
                        <h3 className="text-xl font-bold mb-2">
                          Ready to go live?
                        </h3>
                        <p className="text-sm opacity-80 max-w-md">
                          Your stream will be available to viewers as soon as
                          you start broadcasting.
                        </p>
                      </div>
                      <Button
                        onClick={startStreaming}
                        className={`${
                          mediaAccessGranted
                            ? "bg-red-600 hover:bg-red-700"
                            : "bg-orange-500 hover:bg-orange-600"
                        } text-white font-medium px-6 py-3 rounded-md flex items-center gap-2`}
                      >
                        <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                        {mediaAccessGranted
                          ? "Start Live Streaming"
                          : "Allow Camera & Mic Access"}
                      </Button>
                    </div>
                  )}
                </div>

                <Tabs defaultValue="account" className="relative">
                  <div className="w-full px-4 border-b border-[#E5E7EB]">
                    <TabsList className="grid grid-cols-3 w-fit h-fit gap-3 pb-0">
                      <TabsTrigger
                        value="account"
                        className="text-sm font-medium pb-2"
                      >
                        <div>Description</div>
                      </TabsTrigger>
                    </TabsList>
                  </div>
                  <TabsContent value="account">
                    <p className="text-sm font-normal mt-2 text-[#666666]">
                      <DynamicHTML htmlContent={videoDetails?.description} />
                    </p>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
          </div>
        </div>
      </div>
      {isShareOpen && (
        <SocialShare
          id={slug}
          url={unique_url}
          title={name}
          imageUrl={thumbnail_url}
          onClose={() => setIsShareOpen(false)}
          type="video" // Pass the type prop here
        />
      )}
    </>
  );
};

export default StreamDetailsPage;
