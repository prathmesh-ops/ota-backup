import Head from "next/head";

interface SeoHeadProps {
  title?: string;
  description?: string;
  campaignId?: any;
  baseUrl: any;
  imagePath?: string;
}

const SeoHead: React.FC<SeoHeadProps> = ({
  title = "Ontrack Agent",
  description = "Stream on demand, high quality training content from the industry's leading coaches.",
  campaignId,
  baseUrl,
  imagePath = "/images/ota-seo-logo.png",
}) => {
  const campaignUrl = campaignId
    ? `${baseUrl}/auth/signup?acc_type=creator&campaign=${campaignId}`
    : `${baseUrl}/auth/signup`;

  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={campaignUrl} />

      {/* Open Graph Meta Tags */}
      <meta property="og:type" content="website" />
      <meta property="og:url" content={campaignUrl} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={`${baseUrl}${imagePath}`} />
      <meta property="og:image:alt" content={`${title} Logo`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:site_name" content={title} />

      {/* Twitter Meta Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={campaignUrl} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={`${baseUrl}${imagePath}`} />
      <meta name="twitter:image:alt" content={`${title} Logo`} />
    </Head>
  );
};

export default SeoHead;
