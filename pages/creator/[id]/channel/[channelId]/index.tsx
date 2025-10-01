// pages/channel/[channelId]/index.tsx
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import ChannelDetailPage from "./channelDetailPage";
import { useHasMounted } from "@/customHooks/hasMounted";
import { extractIdFromSlug } from "@/utils/text_utils";
import { stripHtmlTags } from "@/utils/stripHtmlTags";

interface SEOChannelData {
  id: string | number;
  name: string;
  description?: string;
  thumbnail_url?: string;
}

interface ChannelDetailProps {
  seoChannelData: SEOChannelData;
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
}

export async function getServerSideProps(context: any) {
  const { channelId: id } = context.params;

  let seoChannelData: SEOChannelData = {
    id,
    name: "Your Channel App",
    description: "Share and discover amazing content",
    thumbnail_url: "/images/ontrack_logo.png",
  };

  try {
    const response = await Api.getChannelDetailsById(extractIdFromSlug(id));
    if (response.status === true) {
      const data = response.data;
      seoChannelData = {
        id: data.id,
        name: data.name,
        description: data.description,
        thumbnail_url: data.thumbnail_url,
      };
    }
  } catch (error) {

  }

  return {
    props: {
      seoChannelData,
    },
  };
}

const ChannelDetail: React.FC<ChannelDetailProps> = ({
  seoChannelData,
  handleOpenModal,
  handleCloseModal,
}) => {
  const hasMounted = useHasMounted();

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/channel/${seoChannelData.id}`;

  const safeTruncate = (text: string = "", max = 100) =>
    truncateText(text || "", max);

  return (
    <>
      <Head>
        <title>{safeTruncate(seoChannelData.name, 60)}</title>
        <meta
          name="description"
          content={safeTruncate(
            stripHtmlTags(seoChannelData.description || "Share and discover amazing content"),
            150
          )}
        />
        <link rel="canonical" href={unique_url} />
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content={safeTruncate(seoChannelData.name, 60)} />
        <meta
          property="og:description"
          content={safeTruncate(stripHtmlTags(seoChannelData.description || ""), 95)}
        />
        <meta
          property="og:image"
          itemProp="image"
          content={seoChannelData.thumbnail_url || "/images/ontrack_logo.png"}
        />
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta name="twitter:title" content={safeTruncate(seoChannelData.name, 60)} />
        <meta
          name="twitter:description"
          content={safeTruncate(
            stripHtmlTags(seoChannelData.description || "Share and discover amazing content"),
            150
          )}
        />
        <meta
          name="twitter:image"
          content={seoChannelData.thumbnail_url || "https://via.placeholder.com/100"}
        />
        <meta name="twitter:image:width" content="1200" />
        <meta name="twitter:image:height" content="630" />
      </Head>

      {hasMounted  ? (
        <ChannelDetailPage
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
      ) : (
        <div style={{ padding: "2rem", textAlign: "center" }}>Loading channel...</div>
      )}
    </>
  );
};

export default ChannelDetail;
