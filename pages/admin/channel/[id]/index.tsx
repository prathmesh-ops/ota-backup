// pages/index.js
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import ChannelDetailPage from "./channelDetailPage";
import { useHasMounted } from "@/customHooks/hasMounted";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { extractIdFromSlug } from "@/utils/text_utils";

export async function getServerSideProps(context: any) {
  const { id } = context.params;
  let seoData = { id: "", name: "", description: "", thumbnail_url: "" };

  try {
    const response = await Api.getChannelDetailsById(extractIdFromSlug(id));
    if (response.status === true) {

      const data = response.data;
      seoData = {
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
      seoData,
    },
  };
}

interface ChannelDetailProps {
  seoData: {
    id: number | string;
    name: string;
    description: string;
    thumbnail_url: string;
  };
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
}

const ChannelDetail: React.FC<ChannelDetailProps> = ({
  seoData,
  handleOpenModal,
  handleCloseModal,
}) => {
  const hasMounted = useHasMounted();
 

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/channel/${seoData.id}`;
  const thumbnail_url = seoData.thumbnail_url || `${BaseUrl}/images/ontrack_logo.png`;

  function truncateTextSafe(text: string, maxLength: number) {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, text.lastIndexOf(" ", maxLength)) + "...";
  }

  return (
    <>
      <Head>
        <title>{truncateTextSafe(seoData.name || "Your Channel App", 60)}</title>
        <meta
          name="description"
          content={truncateTextSafe(seoData.description || "Share and discover amazing content", 150)}
        />
        <link rel="canonical" href={unique_url} />

        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content={truncateTextSafe(seoData.name || "Your Channel App", 60)} />
        <meta
          property="og:description"
          content={truncateTextSafe(seoData.description || "Share and discover amazing content", 95)}
        />
        <meta property="og:image" content={thumbnail_url} />
        <meta property="og:image:alt" content={seoData.name || "Ontrack Agent Channel"} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        {/* Twitter Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta name="twitter:title" content={truncateTextSafe(seoData.name || "Your Channel App", 60)} />
        <meta name="twitter:description" content={truncateTextSafe(seoData.description || "Explore more", 150)} />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta name="twitter:image:alt" content={seoData.name || "Ontrack Agent Channel"} />
      </Head>

      {hasMounted ? (
        <ChannelDetailPage
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
      ) : (
        <div style={{ textAlign: "center", padding: "2rem" }}>Loading channel details...</div>
      )}
    </>
  );
};

export default ChannelDetail;
