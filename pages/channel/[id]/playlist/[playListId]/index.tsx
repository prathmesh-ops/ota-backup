// pages/video/[slug]/index.tsx
import React, { useEffect } from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import VideoDetailsDisc from "./VideoDetailPage";
import { useRouter } from "next/router";
import PlayListDetails from "./PlayListDetails";
import { extractIdFromSlug } from "@/utils/text_utils";

// types.ts or any other file where you define your types
export interface VideoDetailProps {
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
  videoDetails?: any;
  seriesDetails?: any;
}
export async function getServerSideProps(context: any) {
  const { id, channelId, playListId, video_id } = context.params;
  let videoDetails = null;
  let seriesDetails=null;
  try {
    const response = await Api.getListSeriesListPublic({
      page: 1,
      channel_id: extractIdFromSlug(id),
      series_id: extractIdFromSlug(playListId),
    });
    if (response.status) {
      videoDetails = response.data?.videoseries;
      seriesDetails=response.data;
    }
  } catch (error) {

    videoDetails = null;
    seriesDetails=null;
  }

  return {
    props: {
      videoDetails,
      seriesDetails
    },
  };
}

const VideoDetails: React.FC<VideoDetailProps> = ({
  handleOpenModal,
  handleCloseModal,
  videoDetails,
  seriesDetails
}) => {
  const router = useRouter();
  const { video_id } = router.query;
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/video/${video_id}`;
  const name = videoDetails?.title || "Video Title";
  const thumbnail_url =
    videoDetails?.mux_thumbnail_url || "/images/ontrack_logo.png";
  return (
    <>
      <Head>
        <title>{truncateText(name, 60)}</title>
        <meta
          name="description"
          content={truncateText(
            `Watch ${name}. ${videoDetails?.views || 0} views.`,
            150
          )}
        />
        <meta property="og:type" content="video.other" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content={truncateText(name, 60)} />
        <meta
          property="og:description"
          content={truncateText(
            `Watch ${name}. ${videoDetails?.views || 0} views.`,
            95
          )}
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
          content={truncateText(
            `Watch ${name}. ${videoDetails?.views || 0} views.`,
            150
          )}
        />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta name="twitter:image:width" content="1200" />
        <meta name="twitter:image:height" content="630" />
        <meta
          name="author"
          content={videoDetails?.creator_name || "Your Name"}
        />
        <meta
          name="keywords"
          content={videoDetails?.tags?.join(", ") || "video, content, watch"}
        />
      </Head>
      {video_id ? (
        <VideoDetailsDisc
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
          videoList={videoDetails}
          videoId={video_id}
          seriesDetails={seriesDetails}

        />
      ) : (
        <PlayListDetails
          videoList={videoDetails}
          seriesDetails={seriesDetails}
        />
      )}
    </>
  );
};

export default VideoDetails;
