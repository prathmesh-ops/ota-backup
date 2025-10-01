// pages/video/[slug]/index.tsx
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import VideoDetailsDisc from "./VideoDetailPage";
import { useHasMounted } from "@/customHooks/hasMounted";

interface SEOData {
  id: string;
  title: string;
  mux_thumbnail_url: string;
  views?: number;
  creator_name?: string;
  tags?: string[];
}

export interface VideoDetailProps {
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
  seoData: SEOData;
}

export async function getServerSideProps(context: any) {
  const { slug } = context.params;
  let seoData: SEOData = {
    id: slug,
    title: "",
    mux_thumbnail_url: "",
    views: 0,
    creator_name: "",
    tags: [],
  };
  try {
    const response = await Api.getPublicVideoDetailsById(slug);
    if (response.status === true) {
      const data = response.data;
      seoData = {
        id: data.id,
        title: data?.title,
        mux_thumbnail_url: data?.playbackInfo.playback_id
        ?
            !data?.playbackInfo.is_drm
              ? `https://image.mux.com/${data?.playbackInfo.playback_id}/animated.gif`
              : `https://image.mux.com/${data?.playbackInfo.playback_id}/animated.gif?token=${data?.playbackInfo.gif_token}`
        : "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/9293a042-1be8-494c-9893-1cd432ea5036.png",
        views: data?.views || 0,
        creator_name: data?.creator_name || "",
        tags: data?.tags || [],
      };
    }
  } catch (error) {

  }

  return {
    props: {
      seoData,
    },
  };
}

const VideoDetails: React.FC<VideoDetailProps> = ({
  handleOpenModal,
  handleCloseModal,
  seoData,
}) => {
  const hasMounted = useHasMounted();
 

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/video/${seoData.id}`;
  const name = seoData.title || "Video Title";
  const thumbnail_url = seoData.mux_thumbnail_url || `${BaseUrl}/images/ontrack_logo.png`;

  const safeTruncate = (text: string = "", max = 100) =>
    truncateText(text || "", max);

  return (
    <>
      <Head>
        <title>{safeTruncate(name, 60)}</title>
        <meta name="description" content={safeTruncate(`Watch ${name}. ${seoData.views || 0} views.`, 150)} />
        <link rel="canonical" href={unique_url} />

        {/* Open Graph */}
        <meta property="og:type" content="video.other" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content={safeTruncate(name, 60)} />
        <meta property="og:description" content={safeTruncate(`Watch ${name}. ${seoData.views || 0} views.`, 95)} />
        <meta property="og:image" content={thumbnail_url} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta name="twitter:title" content={safeTruncate(name, 60)} />
        <meta name="twitter:description" content={safeTruncate(`Watch ${name}. ${seoData.views || 0} views.`, 150)} />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta name="twitter:image:width" content="1200" />
        <meta name="twitter:image:height" content="630" />
        <meta name="author" content={seoData.creator_name || "Your Name"} />
        <meta name="keywords" content={seoData.tags?.join(", ") || "video, content, watch"} />
      </Head>

      {hasMounted ? (
        <VideoDetailsDisc
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
      ) : (
        <div style={{ padding: "2rem", textAlign: "center" }}>Loading video...</div>
      )}
    </>
  );
};

export default VideoDetails;
