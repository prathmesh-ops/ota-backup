import React, { useRef, useEffect } from 'react';
import dynamic from 'next/dynamic';

// Create a dynamic component that only renders on the client side
const DynamicVideoPlayer = dynamic(
  () => Promise.resolve(({ stream, autoPlay = true, muted = true, className = '' }:any) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    
    useEffect(() => {
      if (videoRef.current && stream) {
        videoRef.current.srcObject = stream;
      }
      
      return () => {
        if (videoRef.current) {
          videoRef.current.srcObject = null;
        }
      };
    }, [stream]);
    
    return (
      <video
        ref={videoRef}
        autoPlay={autoPlay}
        playsInline
        muted={muted}
        className={className}
      />
    );
  }),
  { ssr: false } // This ensures the component only renders on the client
);

export default DynamicVideoPlayer;
