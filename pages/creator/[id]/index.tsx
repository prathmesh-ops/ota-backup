import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import CreatorDetails from "./creatorDetails";
import { truncateText } from "@/utils/truncateText";
import Head from "next/head";
import { useRouter } from "next/router";
import { extractIdFromSlug } from "@/utils/text_utils";

interface Creator {
  name: string;
  user_profile: {
    profile_picture: string;
  };
  channel_count: number;
  video_count: number;
  tags: string[];
}

interface IndexPageProps {
  creator: Creator;
  loading: boolean;
  id: string;
}

const IndexPage: React.FC<IndexPageProps> = ({
  creator: initialCreator,
  loading: initialLoading,
}) => {
  const router = useRouter();
  const { id } = router.query; // Get the new ID from the URL
  const [creator, setCreator] = useState(initialCreator);
  const [loading, setLoading] = useState(initialLoading);

  useEffect(() => {
          

    if (id) {
      // Fetch new data when ID changes
      
      setLoading(true);
       Api.getCreatorDetailsById(extractIdFromSlug(id))
        .then((response) => {
          if (response.status) {
            setCreator(response.data);
          }
        })
        .catch((error) => {

        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [id]); // Re-run when `id` changes

  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/creator/${id}`;
  const name = creator?.name || "Creator Name";
  const thumbnail_url =
    creator?.user_profile?.profile_picture || "/images/ontrack_logo.png";
  

  return (
    <>
      <Head>
        <title>{truncateText(name, 60)}</title>
        <meta
          name="description"
          content={truncateText(
            `Check out ${name}. ${creator?.channel_count || 0} Channels, ${
              creator?.video_count || 0
            } videos.`,
            150
          )}
        />
        <meta property="og:title" content={truncateText(name, 60)} />
        <meta
          property="og:description"
          content={truncateText(`Check out ${name}.`, 95)}
        />
        <meta property="og:image" itemProp="image" content={thumbnail_url} />

        {/* <meta
          property="og:image:secure_url"
          itemProp="image"
          content={thumbnail_url}
        /> */}

        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={truncateText(name, 60)} />
        <meta
          name="twitter:description"
          content={truncateText(`Check out ${name}.`, 150)}
        />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta name="twitter:image:width" content="1200" />
        <meta name="twitter:image:height" content="630" />
        <meta name="twitter:url" content={unique_url} />

        <meta name="author" content={creator?.name || "Your Name"} />
        <meta
          name="keywords"
          content={creator?.tags?.join(", ") || "creator, channel, videos"}
        />
      </Head>

      <CreatorDetails creator={creator} loading={loading} />
    </>
  );
};

export async function getServerSideProps(context: any) {
  const { id } = context.query;
  let creator = null;
  let loading = true;
  let notFound = false;
  try {
    const response = await Api.getCreatorDetailsById(extractIdFromSlug(id));
    if (response.status === false) {
      notFound = true;
    } else {
      creator = response.data;
      loading = false;
    }
  } catch (error) {

  }

  if (notFound) {
    return { notFound: true };
  }

  return {
    props: { creator, loading, id },
  };
}

export default IndexPage;
