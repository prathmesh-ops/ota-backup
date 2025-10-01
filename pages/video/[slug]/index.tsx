// pages/video/[slug]/index.tsx

import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { useRouter } from "next/router";
import { truncateText } from "@/utils/truncateText";
import { useHasMounted } from "@/customHooks/hasMounted";
import VideoDetailsPage from "./VideoDetailsPage";
import { formatText, extractIdFromSlug, slugify } from "@/utils/text_utils";
import { stripHtmlTags } from "@/utils/stripHtmlTags";

interface SEOVideoData {
  id: string | number;
  title: string;
  description: string;
  views: number;
  thumbnail_url: string;
  creator_name?: string;
  tags?: string[];
  playbackInfo?:any;
}

interface VideoDetailProps {
  seoVideoData: SEOVideoData;
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
}

export async function getServerSideProps(context: any) {
  const { slug } = context.params;

  let seoVideoData: SEOVideoData = {
    id: slug,
    title: "Video Title",
    description: "Watch and enjoy this video.",
    views: 0,
    thumbnail_url: "/images/ontrack_logo.png",
    creator_name: "Ontrack Agent",
    tags: ["video", "content", "watch"],
  };

  try {
    const response = await Api.getPublicVideoDetailsById(extractIdFromSlug(slug));
    if (response.status === true) {
      const video = response.data;
      seoVideoData = {
        id: video.id,
        title: video.title || "Video Title",
        description: video.description || "",
        views: video.views || 0,
        thumbnail_url: video.mux_thumbnail_url || "/images/ontrack_logo.png",
        creator_name: video.creator_name || "Ontrack Agent",
        tags: video.tags || ["video", "content", "watch"],
        playbackInfo:video?.playbackInfo ||{}
      };
    }
  } catch (error) {

  }

  return {
    props: {
      seoVideoData,
    },
  };
}

const VideoDetails: React.FC<VideoDetailProps> = ({
  seoVideoData,
  handleOpenModal,
  handleCloseModal,
}) => {
  const router = useRouter();
  const { slug } = router.query;
  const hasMounted = useHasMounted();

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  let nameForUrl = slugify(seoVideoData?.title,seoVideoData?.id as any);

  const unique_url = `${BaseUrl}/video/${nameForUrl}`;
  const name = seoVideoData.title;
  const description = `Watch ${name}. ${seoVideoData.views || 0} views.`;
const thumbnail_url = seoVideoData?.playbackInfo?.is_drm
    ? `https://image.mux.com/${seoVideoData?.playbackInfo?.playback_id}/animated.gif?token=${seoVideoData?.playbackInfo?.gif_token}`
    : `https://image.mux.com/${seoVideoData?.playbackInfo?.playback_id}/animated.gif`;
  return (
    <>
      <Head>
        <title>{truncateText(name, 60)}</title>
        <meta name="description" content={truncateText(stripHtmlTags(description), 150)} />

        <meta property="og:type" content="video.other" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content={truncateText(name, 60)} />
        <meta
          property="og:description"
          content={truncateText(stripHtmlTags(description), 95)}
        />
        <meta property="og:image" content={thumbnail_url} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta name="twitter:title" content={truncateText(name, 60)} />
        <meta
          name="twitter:description"
          content={truncateText(stripHtmlTags(description), 150)}
        />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta name="twitter:image:width" content="1200" />
        <meta name="twitter:image:height" content="630" />

        <meta
          name="author"
          content={seoVideoData.creator_name || "Ontrack Agent"}
        />
        <meta
          name="keywords"
          content={seoVideoData.tags?.join(", ") || "video, content, watch"}
        />
      </Head>

      {hasMounted ? (
        <VideoDetailsPage
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
      ) : (
        <div style={{ padding: "2rem", textAlign: "center" }}>
          Loading video...
        </div>
      )}
    </>
  );
};

export default VideoDetails;
