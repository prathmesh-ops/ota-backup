// // pages/video/[slug]/index.tsx
// import React from "react";
// import Api from "@/services/ApiServices";
// import Head from "next/head";
// import { truncateText } from "@/utils/truncateText";
// import { extractIdFromSlug } from "@/utils/text_utils";
// import StreamDetailsPage from "./streamDetailsPage";

// // types.ts or any other file where you define your types
// export interface VideoDetailProps {
//   handleOpenModal: (content: React.ReactNode) => void;
//   handleCloseModal: () => void;
//   videoDetails: any;
// }
// export async function getServerSideProps(context: any) {

//   const { slug } = context.params;
//   let videoDetails;

//   try {
//     const response = await Api.getLiveSTreamDetails(extractIdFromSlug(slug));

//     if (response.status == true) {
//       videoDetails = response.data;
//     }
//   } catch (error) {

//     videoDetails = null;
//   }
//   return {
//     props: {
//       videoDetails,
//     },
//   };
// }

// const VideoDetails: React.FC<VideoDetailProps> = ({
//   handleOpenModal,
//   handleCloseModal,
//   videoDetails,
// }) => {

//   const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

//   const unique_url = `${BaseUrl}/video/${videoDetails?.slug}`;
//   const name = videoDetails?.title || "Video Title";
//   const thumbnail_url =
//     videoDetails?.mux_thumbnail_url || "/images/ontrack_logo.png";

//   return (
//     <>
//       <Head>
//         <title>{truncateText(name, 60)}</title>
//         <meta
//           name="description"
//           content={truncateText(
//             `Watch ${name}. ${videoDetails?.views || 0} views.`,
//             150
//           )}
//         />
//         <meta property="og:type" content="video.other" />
//         <meta property="og:url" content={unique_url} />
//         <meta property="og:title" content={truncateText(name, 60)} />
//         <meta
//           property="og:description"
//           content={truncateText(
//             `Watch ${name}. ${videoDetails?.views || 0} views.`,
//             95
//           )}
//         />
//         <meta property="og:image" content={thumbnail_url} />
//         {/* <meta property="og:image:secure_url" content={thumbnail_url} /> */}
//         <meta property="og:image:width" content="1200" />
//         <meta property="og:image:height" content="630" />
//         <meta property="og:locale" content="en_US" />
//         <meta property="og:site_name" content="Ontrack Agent" />
//         {/* <meta property="og:video" content={video_url} />
//         <meta property="og:video:secure_url" content={video_url} />
//         <meta
//           property="og:video:type"
//           content="application/x-shockwave-flash"
//         />
//         <meta property="og:video:width" content="1280" />
//         <meta property="og:video:height" content="720" /> */}

//         <meta name="twitter:card" content="summary_large_image" />
//         <meta name="twitter:url" content={unique_url} />
//         <meta name="twitter:title" content={truncateText(name, 60)} />
//         <meta
//           name="twitter:description"
//           content={truncateText(
//             `Watch ${name}. ${videoDetails?.views || 0} views.`,
//             150
//           )}
//         />
//         <meta name="twitter:image" content={thumbnail_url} />
//         <meta name="twitter:image:width" content="1200" />
//         <meta name="twitter:image:height" content="630" />
//         <meta
//           name="author"
//           content={videoDetails?.creator_name || "Your Name"}
//         />
//         <meta
//           name="keywords"
//           content={videoDetails?.tags?.join(", ") || "video, content, watch"}
//         />
//       </Head>
//       {/* <StreamDetailsPage
//         handleOpenModal={handleOpenModal}
//         handleCloseModal={handleCloseModal}
//       /> */}
//     </>
//   );
// };

// export default VideoDetails;
import React from "react";
import StreamDetailsPage from "./streamDetailsPage";
export interface VideoDetailProps {
  handleOpenModal: (content: React.ReactNode) => void;
  handleCloseModal: () => void;
}
const Index = ({ handleOpenModal, handleCloseModal }:VideoDetailProps) => {
  return (
    <div>
      <StreamDetailsPage
        handleOpenModal={handleOpenModal}
        handleCloseModal={handleCloseModal}
      />{" "}
    </div>
  );
};

export default Index;
