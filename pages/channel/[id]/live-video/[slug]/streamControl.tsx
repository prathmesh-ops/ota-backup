//@ts-nocheck
import React, { ReactNode, useEffect, useRef, useState } from "react";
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
import { Copy, Send } from "lucide-react";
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
import { io, Socket } from "socket.io-client";
import MuxPlayer from "@mux/mux-player-react";
import { extractIdFromSlug, slugify } from "@/utils/text_utils";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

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
  const { slug, streamkey } = router.query;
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
  const account_type =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";

  const [streamKey, setStreamKey] = useState(streamkey);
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
      } else {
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
    const newSocket: any = io("http://54.165.89.156:3000");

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
  }, [streamKey]);

  // Get user media on component mount
  useEffect(() => {
    const getMedia = async () => {
      try {
        const userMedia = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: true,
        });

        setMedia(userMedia);

        if (videoRef.current) {
          videoRef.current.srcObject = userMedia;
        }
      } catch (error) {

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
    if (!socket || !socket.connected) {

      const newSocket = io("http://54.165.89.156:3000");

      // Add event listeners for debugging
      newSocket.on("connect", () => {

      });

      newSocket.on("error", (error) => {

        toast.error("Stream connection error. Please try again.");
      });

      newSocket.on("streamStarted", () => {

        toast.success("Stream confirmed by server");
      });

      setSocket(newSocket);
      return newSocket;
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
  const updateTime = async (start: boolean) => {
    const now = new Date();

    // Format date: YYYY-MM-DD
    const date = now.toISOString().split('T')[0];

    // Format time: HH:mm:ss
    const time = now.toTimeString().split(' ')[0];

    // Create different payloads based on whether we're starting or ending the stream
    let payload;

    if (start) {
      // When starting a livestream, send all parameters
      // Get duration from localStorage if available
      const savedDuration = localStorage.getItem("stream_selected_duration");
      const duration = savedDuration ? parseInt(savedDuration) : 30;

      payload = {
        id: extractIdFromSlug(slug),
        start_date: date,
        start_time: time,
        livestream_duration: duration,
        planned_duration: duration,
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
    } catch (err) {
      console.error("Error updating livestream time:", err);
    }
  };

  // Start streaming function
  const startStreaming = () => {
    if (!streamKey?.trim()) {
      alert("Please enter a valid stream key");
      return;
    }
    updateTime(true)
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
  };

  // Stop streaming function
  const stopStreaming = () => {

    updateTime(false)
    try {
      // Clear any debug interval
      if (debugIntervalId) {

        clearInterval(debugIntervalId);
        setDebugIntervalId(null);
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

          track.stop();
        });
        setMedia(null);
      }

      // Stop camera stream if separate
      if (cameraStream && cameraStream !== media) {

        cameraStream.getTracks().forEach((track) => {

          track.stop();
        });
        setCameraStream(null);
      }

      // Clear video elements
      if (videoRef.current) {

        videoRef.current.srcObject = null;
        videoRef.current.load(); // Force reload
      }

      if (pipVideoRef.current) {

        pipVideoRef.current.srcObject = null;
        pipVideoRef.current.load(); // Force reload
      }

      // Notify server about stream ending
      if (socket?.connected) {

        socket.emit("stopStream", { streamKey });

        // Don't disconnect the socket, just notify about stopping
        // This allows for reconnecting later without creating a new socket
      }

      // Reset state
      setIsStreaming(false);
      setIsScreenSharing(false);
      setStreamUrl("");

      toast.success("Streaming stopped successfully");
    } catch (error) {

      toast.error("Error stopping stream: " + error.message);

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
  const startScreenSharing = async () => {
    try {
      // Check if we're already streaming, if not, start streaming first
      if (!isStreaming) {
        toast.info("Starting streaming before screen sharing...");
        await startStreaming();
        // Add a small delay to ensure streaming is established
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }


      toast.info("Preparing screen sharing...");

      // First, save the current camera stream for PiP
      if (media) {

        setCameraStream(media);
      } else {
        // If no media is available, get a camera stream first
        try {
          const cameraStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true,
          });
          setCameraStream(cameraStream);
        } catch (e) {

          // Continue without camera PiP if it fails
        }
      }

      // Stop the current mediaRecorder but don't reset it
      if (mediaRecorder && mediaRecorder.state === "recording") {

        try {
          mediaRecorder.pause();
        } catch (e) {

        }
      }

      // Get screen sharing stream with high quality

      const screenStream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "always",
          displaySurface: "monitor",
          width: { ideal: 1920 },
          height: { ideal: 1080 },
          frameRate: { ideal: 30 },
        },
        audio: true,
      });

      console.log(
        "Screen sharing stream obtained with tracks:",
        screenStream
          .getTracks()
          .map((t) => `${t.kind}: ${t.label}`)
          .join(", ")
      );

      // Handle user ending screen sharing from browser UI
      screenStream.getVideoTracks()[0].addEventListener("ended", () => {

        switchToCamera(); // Automatically switch back to camera
      });

      // Add audio from camera if screen doesn't have audio
      const hasScreenAudio = screenStream.getAudioTracks().length > 0;


      if (
        !hasScreenAudio &&
        cameraStream &&
        cameraStream.getAudioTracks().length > 0
      ) {
        try {

          screenStream.addTrack(cameraStream.getAudioTracks()[0].clone());
        } catch (error) {

        }
      }

      // Display the screen in the main video element
      if (videoRef.current) {

        videoRef.current.srcObject = screenStream;
        videoRef.current.muted = false; // Unmute to hear audio
        await videoRef.current.play().catch((err) => {

        });
      }

      // Display the camera in the PiP video element
      if (pipVideoRef.current && cameraStream) {

        pipVideoRef.current.srcObject = cameraStream;
        await pipVideoRef.current.play().catch((err) => {

        });
      }

      // Make sure we have a socket connection
      const currentSocket = ensureSocketConnection();

      // Make sure we're connected before proceeding
      if (!currentSocket.connected) {

        await new Promise((resolve) => {
          const checkConnection = () => {
            if (currentSocket.connected) {
              resolve(true);
            } else {
              setTimeout(checkConnection, 100);
            }
          };
          checkConnection();
        });
      }

      // Re-send the stream key to the server
      if (streamKey) {
        console.log(
          "Sending stream key to server for screen sharing:",
          streamKey
        );
        currentSocket.emit("streamKey", streamKey);

        // Add a delay to ensure the server processes the stream key

        await new Promise((resolve) => setTimeout(resolve, 1000));
      } else {

        toast.error("Stream key missing. Please restart streaming.");
        return;
      }

      // Create a new MediaRecorder with the screen stream

      const recorder = new MediaRecorder(screenStream, {
        mimeType: "video/webm;codecs=vp9,opus", // Specify codec for better compatibility
        audioBitsPerSecond: 128000,
        videoBitsPerSecond: 3000000, // Higher bitrate for screen sharing
      });

      // Set up data handling
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          console.log(
            `Sending screen sharing chunk of size: ${event.data.size} bytes`
          );

          if (currentSocket.connected) {
            currentSocket.emit("binarystream", event.data);
          } else {
            console.warn(
              "Socket not connected, cannot send screen sharing data"
            );
            const newSocket = ensureSocketConnection();
            if (newSocket.connected) {
              newSocket.emit("binarystream", event.data);
            }
          }
        } else {

        }
      };

      // Handle recorder errors
      recorder.onerror = (event) => {

        toast.error("Screen sharing recording error occurred");
      };

      // Start recording with smaller timeslices for more frequent chunks

      recorder.start(50); // Send data every 50ms for more responsive streaming

      // Update state
      setMedia(screenStream);
      setMediaRecorder(recorder);
      setIsScreenSharing(true);

      toast.success("Screen sharing with camera started");
    } catch (error) {

      toast.error("Failed to share screen: " + error.message);

      // If screen sharing fails, try to go back to camera mode
      try {
        switchToCamera();
      } catch (e) {
        console.error(
          "Failed to switch back to camera after screen sharing error:",
          e
        );
      }
    }
  };

  // const startScreenSharing = async () => {
  //   try {
  //     // Keep the camera stream for PiP
  //     const screenStream = await navigator.mediaDevices.getDisplayMedia({
  //       video: true,
  //       audio: true,
  //     });

  //     // When user ends screen sharing from browser UI
  //     screenStream.getVideoTracks()[0].addEventListener("ended", () => {
  //       switchToCamera();
  //     });

  //     // Create a new stream that combines screen sharing video with the original audio
  //     if (cameraStream) {
  //       // Only add the camera audio to screen if there is no audio in screen sharing
  //       // And safely check if getAudioTracks exists and returns tracks
  //       const hasScreenAudio = screenStream.getAudioTracks && screenStream.getAudioTracks().length > 0;
  //       const hasCameraAudio = cameraStream.getAudioTracks && cameraStream.getAudioTracks().length > 0;

  //       if (!hasScreenAudio && hasCameraAudio) {
  //         try {
  //           screenStream.addTrack(cameraStream.getAudioTracks()[0]);
  //         } catch (error) {

  //         }
  //       }
  //     }

  //     setMediaRecorder(screenStream);
  //     setMedia(screenStream)
  //     setIsScreenSharing(true);
  //     toast.success("Screen sharing started");
  //   } catch (error) {

  //     toast.error("Failed to share screen");
  //   }
  // };
  // const startScreenSharing = async () => {
  //   try {
  //     const screenStream = await navigator.mediaDevices.getDisplayMedia({
  //       video: true,
  //       audio: true,
  //     });

  //     if (videoRef.current) {
  //       videoRef.current.srcObject = screenStream;
  //     }

  //     // Stop old media recorder
  //     if (mediaRecorder) {
  //       mediaRecorder.stop();
  //     }

  //     setMedia(screenStream);

  //     if (socket && socket.connected) {
  //       const recorder = new MediaRecorder(screenStream, {
  //         audioBitsPerSecond: 128000,
  //         videoBitsPerSecond: 2500000,
  //         framerate: 25,
  //       });

  //       recorder.ondataavailable = (event) => {
  //         socket.emit("binarystream", event.data);
  //       };

  //       recorder.start(25);
  //       setMediaRecorder(recorder);
  //     }

  //   } catch (error) {

  //     alert('Could not start screen sharing: ' + error.message);
  //   }
  // };
  const switchToCamera = async () => {

    toast.info("Switching back to camera mode...");

    try {
      // First, update the state to indicate we're no longer screen sharing
      setIsScreenSharing(false);

      // Stop all tracks in the current media stream (screen sharing)
      if (media) {

        media.getTracks().forEach((track) => {
          track.stop();
        });
      }

      // If we have a mediaRecorder, we'll pause it but not stop it
      if (mediaRecorder && mediaRecorder.state === "recording") {

        try {
          mediaRecorder.pause();
        } catch (e) {

        }
      }

      // Clear PiP video
      if (pipVideoRef.current) {

        pipVideoRef.current.srcObject = null;
      }

      // Make sure we have a socket connection
      const currentSocket = ensureSocketConnection();

      // Make sure we're connected before proceeding
      if (!currentSocket.connected) {

        await new Promise((resolve) => {
          const checkConnection = () => {
            if (currentSocket.connected) {
              resolve(true);
            } else {
              setTimeout(checkConnection, 100);
            }
          };
          checkConnection();
        });
      }

      // Re-send the stream key to the server - this is critical for maintaining the same stream
      if (streamKey) {

        currentSocket.emit("streamKey", streamKey);

        // Add a delay to ensure the server processes the stream key

        await new Promise((resolve) => setTimeout(resolve, 1000));
      } else {

        toast.error("Stream key missing. Please restart streaming.");
        return; // Exit early if no stream key
      }

      // Get fresh camera stream with high quality

      const newCameraStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          frameRate: { ideal: 30 },
        },
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      console.log(
        "Camera stream obtained with tracks:",
        newCameraStream
          .getTracks()
          .map((t) => `${t.kind}: ${t.label}`)
          .join(", ")
      );

      // Set the new camera stream to the main video element
      if (videoRef.current) {

        videoRef.current.srcObject = newCameraStream;
        videoRef.current.muted = true; // Mute to prevent feedback
        await videoRef.current.play().catch((err) => {

        });
      }

      // Create a new MediaRecorder with the camera stream

      const recorder = new MediaRecorder(newCameraStream, {
        mimeType: "video/webm;codecs=vp9,opus", // Specify codec for better compatibility
        audioBitsPerSecond: 128000,
        videoBitsPerSecond: 2500000,
        framerate: 30,
      });

      // Set up data handling - using the same streamKey as before
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {


          if (currentSocket.connected) {
            currentSocket.emit("binarystream", event.data);
          } else {

            const newSocket = ensureSocketConnection();
            if (newSocket.connected) {
              // Make sure to send the stream key first
              newSocket.emit("streamKey", streamKey);
              // Then send the data
              newSocket.emit("binarystream", event.data);
            }
          }
        } else {

        }
      };

      // Handle recorder errors
      recorder.onerror = (event) => {

        toast.error("Camera recording error occurred");
      };

      // Start recording with smaller timeslices for more frequent chunks

      recorder.start(100); // Send data every 100ms for more responsive streaming

      // Update state
      setMedia(newCameraStream);
      setCameraStream(newCameraStream);
      setMediaRecorder(recorder);

      toast.success("Switched to camera only mode");
    } catch (error) {

      toast.error("Failed to switch to camera: " + error.message);

      // Try to restart streaming from scratch if we encounter an error
      if (isStreaming) {
        try {

          // First stop streaming
          stopStreaming();
          // Wait a bit
          setTimeout(() => {
            // Then start streaming again
            startStreaming();
          }, 2000);
        } catch (e) {

        }
      }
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

  useEffect(() => {
    if (pipVideoRef.current && cameraStream instanceof MediaStream) {
      pipVideoRef.current.srcObject = cameraStream;
    }
  }, [cameraStream]);

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/channel/${slugify(
    channel?.name,
    channel?.id
  )}/video/${slugify(videoDetails?.title, videoDetails?.id)}`; // Replace with your actual URL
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
          {/* <div className="w-full flex flex-row justify-end">
            {isStreaming && (
              <div className="flex gap-2">
                {!isScreenSharing ? (
                  <Button
                    className="share-screen-btn bg-blue-500 hover:bg-blue-600 text-white font-medium px-4 py-2 flex items-center gap-2"
                    onClick={startScreenSharing}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect
                        x="2"
                        y="3"
                        width="20"
                        height="14"
                        rx="2"
                        ry="2"
                      ></rect>
                      <line x1="8" y1="21" x2="16" y2="21"></line>
                      <line x1="12" y1="17" x2="12" y2="21"></line>
                    </svg>
                    Share Screen with Camera
                  </Button>
                ) : (
                  <Button
                    className="switch-camera-btn bg-green-500 hover:bg-green-600 text-white font-medium px-4 py-2 flex items-center gap-2"
                    onClick={switchToCamera}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                      <circle cx="12" cy="13" r="4"></circle>
                    </svg>
                    Switch to Camera Only
                  </Button>
                )}
                <Button
                  className="stop-streaming-btn bg-red-500 hover:bg-red-600 text-white"
                  onClick={stopStreaming}
                >
                  Stop Streaming
                </Button>
              </div>
            )}
          </div> */}
        </div>
        <div className="flex items-center gap-2 mb-4 text-white w-full">
          <div className="w-32 font-medium">Live Stream Link</div>
          <div className="flex-1 max-w-2xl relative">
            <Input
              className="pr-12 bg-gray-800 border-gray-700 text-white"
              value={`${BaseUrl}/channel/${slugify(
                videoDetails?.channel_name,
                videoDetails?.channel_id
              )}/live-video-stream/${slugify(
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
                  `${BaseUrl}/channel/${slugify(
                    videoDetails?.channel_name,
                    videoDetails?.channel_id
                  )}/live-video-stream/${slugify(
                    videoDetails?.title,
                    videoDetails?.id
                  )}`
                )
              }
              title="Copy stream URL"
            >
              <Copy className="h-4 w-4 text-green-500" />
            </Button>
          </div>
          {isStreaming && (
            <div className="flex items-center gap-1 bg-green-600 text-white px-2 py-1 rounded-md">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-xs font-medium">LIVE</span>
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
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted={!isScreenSharing} // Optional: mute camera feed, unmute shared screen
                      className="w-full h-full object-cover"
                    />

                    {/* PiP camera feed when screen sharing */}
                    {isScreenSharing && cameraStream && (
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
                    )}

                    {/* Status indicator for screen sharing */}
                    {isScreenSharing && (
                      <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-2 rounded-md shadow-md z-30">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          <span className="font-medium">
                            Screen Sharing Active
                          </span>
                        </div>
                      </div>
                    )}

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
                        className="bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-3 rounded-md flex items-center gap-2"
                      >
                        <div className="w-3 h-3 bg-white rounded-full animate-pulse"></div>
                        Start Live Streaming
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
