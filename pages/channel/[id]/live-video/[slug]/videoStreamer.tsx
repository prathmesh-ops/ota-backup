import React, { useRef, useEffect } from "react";
import { cn } from "@/lib/utils";

interface VideoPlayerProps {
  stream: MediaStream | null;
  isStreaming: boolean;
  isScreenSharing: boolean;
  cameraStream?: MediaStream | null;
  className?: string;
}

const VideoPlayer = ({
  stream,
  isStreaming,
  isScreenSharing,
  cameraStream,
  className,
}: VideoPlayerProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const pipVideoRef = useRef<HTMLVideoElement>(null);
  
  // Set up the main stream
  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  // Set up the PiP camera stream when screen sharing
  useEffect(() => {
    if (isScreenSharing && pipVideoRef.current && cameraStream) {
      pipVideoRef.current.srcObject = cameraStream;
    }
  }, [isScreenSharing, cameraStream]);

  return (
    <div className={cn(
      "relative rounded-md overflow-hidden bg-slate-100 w-full h-full min-h-[400px]",
      className
    )}>
      {/* Main video element */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        className="w-full h-full object-cover"
      />
      
      {/* PiP camera feed when screen sharing */}
      {isScreenSharing && cameraStream && (
        <div className="absolute bottom-4 right-4 w-48 h-36 shadow-md border-2 border-white z-10 rounded-md overflow-hidden">
          <video
            ref={pipVideoRef}
            autoPlay
            muted
            playsInline
            className="w-full h-full object-cover"
          />
          <div className="absolute top-1 left-1">
            {/* <LiveIndicator isLive={isStreaming} className="scale-75" /> */}
          </div>
        </div>
      )}
      
      {!isStreaming && (
        <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-30">
          <div className="text-center p-4 rounded-md">
            <p className="text-white text-lg font-medium">
              Start streaming to begin your broadcast
            </p>
          </div>
        </div>
      )}
      
      <div className="absolute top-3 left-3">
        {/* <LiveIndicator isLive={isStreaming} /> */}
      </div>
    </div>
  );
};

export default VideoPlayer;