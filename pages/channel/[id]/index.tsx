// pages/index.js
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import ChannleDetailPage from "./ChannleDetailPage";
import { useHasMounted } from "@/customHooks/hasMounted";
import { formatText, extractIdFromSlug, slugify } from "@/utils/text_utils";
import { stripHtmlTags } from "@/utils/stripHtmlTags";

export async function getServerSideProps(context: any) {
  const { id } = context.params;
  let seoData = { name: "", description: "", thumbnail_url: "", id: "" };

  try {
    const response = await Api.getChannelDetailsById(extractIdFromSlug(id));
    if (response.status == true) {
      const data = response.data;

      // Only return the necessary data for SEO (filtered fields)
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
      seoData, // Send only SEO-related data to the frontend
    },
  };
}

interface ChannelDetailProps {
  seoData: any; // SEO-related fields only
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
}

const ChannelDetail: React.FC<ChannelDetailProps> = ({
  seoData,
  handleOpenModal,
  handleCloseModal,
}) => {
  const hasMounted = useHasMounted();
  const [channel, setChannel] = useState<any>(null);

  useEffect(() => {
    const fetchChannelData = async () => {
      try {
        const response = await Api.getChannelDetailsById(seoData.id);
        if (response.status === true) {
          setChannel(response.data);
        }
      } catch (error) {

      }
    };

    if (hasMounted) {
      fetchChannelData();
    }
  }, [hasMounted, seoData.id]);

  if (!seoData) return <div>Loading...</div>; // Show loading until the channel is fetched

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  let name=slugify(seoData?.name,seoData?.id)
  const unique_url = `${BaseUrl}/channel/${name}`;
  const thumbnail_url = seoData?.thumbnail_url || `${BaseUrl}/images/ontrack_logo.png`;

  function truncateTextSafe(text: any, maxLength: number) {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, text.lastIndexOf(" ", maxLength)) + "..."; // Avoid cutting words
  }

  return (
    <>
      <Head>
        <title>{truncateTextSafe(seoData?.name || "Your Channel App", 60)}</title>
        <meta
          name="description"
          content={truncateTextSafe(stripHtmlTags(seoData?.description || "Share and discover amazing content"), 150)}
        />
        <link rel="canonical" href={unique_url} />

        {/* Open Graph Meta Tags */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={unique_url} />
        <meta
          property="og:title"
          content={truncateTextSafe(seoData?.name || "Your Channel App", 60)}
        />
        <meta
          property="og:description"
          content={truncateTextSafe(stripHtmlTags(seoData?.description || "Share and discover amazing content"), 95)}
        />
        <meta property="og:image" content={thumbnail_url} />
        <meta
          property="og:image:alt"
          content={seoData?.name || "Ontrack Agent Channel"}
        />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        {/* Twitter Meta Tags */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta
          name="twitter:title"
          content={truncateTextSafe(seoData?.name || "Your Channel App", 60)}
        />
        <meta
          name="twitter:description"
          content={truncateTextSafe(stripHtmlTags(seoData?.description || "Explore more"), 150)}
        />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta
          name="twitter:image:alt"
          content={seoData?.name || "Ontrack Agent Channel"}
        />
      </Head>
      {hasMounted && channel ? (
        <ChannleDetailPage
          channel={channel}
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
       ) : (
        <div>Loading...</div>
      )}
    </>
  );
};

export default ChannelDetail;
