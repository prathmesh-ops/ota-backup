// pages/video/[slug]/index.tsx
import React from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import VideoDetailsDisc from "./VideoDetailPage";
import { extractIdFromSlug } from "@/utils/text_utils";

// types.ts or any other file where you define your types
export interface VideoDetailProps {
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
  videoDetails: any;
}

const VideoDetails: React.FC<VideoDetailProps> = ({
  handleOpenModal,
  handleCloseModal,
}) => {
  return (
    <>
      <VideoDetailsDisc
        handleOpenModal={handleOpenModal}
        handleCloseModal={handleCloseModal}
      />
    </>
  );
};

export default VideoDetails;
