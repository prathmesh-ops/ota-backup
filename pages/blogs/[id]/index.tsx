// pages/blogs/[id]/index.tsx

import BlogDetail from "@/components/common/blog/BlogDetail";
import Head from "next/head";
import React from "react";
import Api from "@/services/ApiServices";

interface Tag {
  id: string;
  name: string;
}

interface Blog {
  auth_blog_id: string;
  title: string;
  short_description: string;
  image: string;
  tags?: Tag[];
  created_at?: string;
  updated_at?: string;
  [key: string]: any;
}

export async function getServerSideProps(context: any) {
  const { id } = context.params;

  let blog: Blog | null = null;

  try {
    const response = await Api.getPostById(id);
    if (response.status) {
      blog = response.data;
    }
  } catch (error) {

  }

  if (!blog) {
    return {
      notFound: true,
    };
  }

  return {
    props: {
      blog,
    },
  };
}

interface BlogPageProps {
  blog: Blog;
}

const BlogPage: React.FC<BlogPageProps> = ({ blog }) => {
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/blogs/${blog.auth_blog_id}`;
  const thumbnail_url = blog?.image || "/images/ontrack-logo.png";

  const truncateTextSafe = (text: string, maxLength: number) => {
    if (!text) return "";
    if (text.length <= maxLength) return text;
    return text.substring(0, text.lastIndexOf(" ", maxLength)) + "...";
  };

  const keywords = Array.isArray(blog?.tags) && blog.tags.length > 0
  ? [...blog.tags.map(tag => tag.name).filter(Boolean), "blogs","New"].join(", ")
  : "creator, channel, videos, blogs";

  return (
    <>
      <Head>
        <title>{truncateTextSafe(blog.title, 60)}</title>
        <meta name="description" content={truncateTextSafe(blog.short_description, 350)} />
        <link rel="canonical" href={unique_url} />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={unique_url} />
        <meta property="og:title" content={truncateTextSafe(blog.title, 60)} />
        <meta property="og:description" content={truncateTextSafe(blog.short_description, 350)} />
        <meta property="og:image" content={thumbnail_url} />
        <meta property="og:image:alt" content={blog.title} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="en_US" />
        <meta property="og:site_name" content="Ontrack Agent" />

        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:url" content={unique_url} />
        <meta name="twitter:title" content={truncateTextSafe(blog.title, 60)} />
        <meta name="twitter:description" content={truncateTextSafe(blog.short_description, 350)} />
        <meta name="twitter:image" content={thumbnail_url} />
        <meta name="twitter:image:alt" content={blog.title} />
        <meta name="keywords" content={keywords} />
        <link rel="icon" href="/favicon.ico" />
        <meta name="language" content="en" />
        <link rel="apple-touch-icon" sizes="180x180" href="/images/ontrack_logo.png" />
      </Head>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            mainEntityOfPage: {
              "@type": "WebPage",
              "@id": unique_url,
            },
            headline: blog.title,
            description: blog.short_description,
            image: thumbnail_url,
            author: {
              "@type": "Organization",
              name: "Ontrack Agent",
            },
            publisher: {
              "@type": "Organization",
              name: "Ontrack Agent",
              logo: {
                "@type": "ImageObject",
                url: `${BaseUrl}/images/ontrack_logo.png`,
              },
            },
            datePublished: blog?.created_at || "2024-01-01",
            dateModified: blog?.updated_at || "2024-01-01",
          }),
        }}
      />

      <h1 className="hidden">{blog.title}</h1>
      <BlogDetail post={blog} />
    </>
  );
};

export default BlogPage;
