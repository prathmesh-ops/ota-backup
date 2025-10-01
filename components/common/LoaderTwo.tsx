import React from 'react';
import Head from "next/head";
import { useRouter } from 'next/router';

const Loader = () => {
    const router = useRouter();
  
  const { id } = router.query;

  const unique_url = `https://dev-app.ontrackagent.com/creator/${id}`;

  return (
    <div className="flex items-center justify-center h-screen">
      {/* <Head>
        <title>Loader</title>
        <meta name="description" content="Loader2222" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content="Loader ree22222" />
        <meta property="og:image" content="https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/54249ece-f6de-413d-b0d3-6b19f7dfd619.png"/>
        <meta property="og:description" content="Loader laoding 2222" />
      </Head> */}
      <div className="w-12 h-12 border-4 border-red-500 border-solid border-t-transparent rounded-full animate-spin"></div>
    </div>
  );
};

export default Loader;
