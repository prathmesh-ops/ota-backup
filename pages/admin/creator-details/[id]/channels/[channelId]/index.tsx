// pages/index.js
import React from "react";
import Api from "@/services/ApiServices";
import Head from "next/head";
import { truncateText } from "@/utils/truncateText";
import ChannelDetailPage from "./channelDetailPage";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";

export async function getServerSideProps(context: any) {
  const { channelId:id } = context.params;
  

  let channel;

  try {
    const response = await Api.getChannelDetailsById(Number(id));
    if (response.status == true) {
      channel = response.data;
    }
  } catch (error) {

    channel = null;
  }

  return {
    props: {
      channel,
    },
  };
}
interface ChannelDetailProps {
  channel: any; // You can define a more specific type if you know the structure of the channel data
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
}

const ChannelDetail: React.FC<ChannelDetailProps> = ({
  channel,
  handleOpenModal,
  handleCloseModal,
}) => {
  
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  const unique_url = `${BaseUrl}/channel/${channel?.id}`;

  return (
    <>
       <Head>
        <title>{truncateText(channel?.name || "Your Channel App", 60)}</title>
        <meta
          name="description"
          content={truncateText(
            channel?.description || "Share and discover amazing content",
            150
          )}
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={unique_url} />
        <meta
          property="og:title"
          content={truncateText(channel?.name || "Your Channel App", 60)}
        />
        <meta
          property="og:description"
          content={truncateText(
            channel?.description || "Share and discover amazing content",
            95
          )}
        />
        <meta
          property="og:image"
          itemProp="image"
          content={channel?.thumbnail_url || "/images/ontrack_logo.png"}
        />
        {/* <meta
          property="og:image:secure_url"
          itemProp="image"
          content={channel?.thumbnail_url || "https://via.placeholder.com/100"}
        /> */}
        <meta property="og:image:type" content="image/png" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta
          name="twitter:title"
          content={truncateText(channel?.name || "Your Channel App", 60)}
        />
        <meta
          name="twitter:description"
          content={truncateText(
            channel?.description || "Share and discover amazing content",
            150
          )}
        />
        <meta
          name="twitter:image"
          content={channel?.thumbnail_url || "https://via.placeholder.com/100"}
        />
        <meta name="twitter:image:width" content="1200" />
        <meta name="twitter:image:height" content="630" />
      </Head>

      <ChannelDetailPage
        handleOpenModal={handleOpenModal}
        handleCloseModal={handleCloseModal}
      />
    </>
  );
};

export default ChannelDetail;
