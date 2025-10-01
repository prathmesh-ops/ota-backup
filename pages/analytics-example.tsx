import React from 'react';
import AnalyticsExample from '@/components/AnalyticsExample';
import { NextPage } from 'next';
import Head from 'next/head';

const AnalyticsExamplePage: NextPage = () => {
  return (
    <>
      <Head>
        <title>Google Analytics Example</title>
        <meta name="description" content="Example page demonstrating Google Analytics integration" />
      </Head>
      
      <div className="container mx-auto py-8">
        <h1 className="text-2xl font-bold mb-6">Google Analytics Integration</h1>
        <AnalyticsExample />
      </div>
    </>
  );
};

export default AnalyticsExamplePage;
