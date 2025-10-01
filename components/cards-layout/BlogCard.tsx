import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useCategories } from "@/customHooks/useCategory";
import { useRouter } from "next/router";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { Badge } from "../ui/badge";
import { decodeHTMLEntities, formatText, slugify } from "@/utils/text_utils";

export interface BlogPost {
  id: string;
  title: string;
  short_description: string;
  image: string;
  creator_name: string;
  creator_profile_picture: string;
  category_id: string;
  createdAt: string;
  auth_blog_id?: any;
  visibility?: any;
  creator_id?: any;
  status?:any;
}

interface BlogCardProps {
  post: BlogPost;
  index: number;
  setCallbackUrl?: any;
  setShowAuthModal?: any;
}

const BlogCard: React.FC<BlogCardProps> = ({
  post,
  index,
  setCallbackUrl,
  setShowAuthModal,
}) => {
  const [mounted, setMounted] = React.useState(false);
  const [options, setOptions] = useState([]);
  const [imageSrc, setImageSrc] = useState("");
  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL
  const router = useRouter();
  const {
    data:categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();
  React.useEffect(() => {
    setMounted(true);
    setImageSrc(validateUrl(post.image));
  }, []);
  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    } else {
      return fallbackUrl;
    }
    // If it's not absolute, return the fallback
  };
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  useEffect(() => {
    const newData: any = categories?.map((item: any) => ({
      label: item.label,
      value: item.name,
      category_id: item.id,
    }));
    setOptions(newData);
  }, [categories]);
  return (
    <div
      onClick={() =>
        // /blogs/
        {
          if (getAccountType() === "" && post?.visibility === "private") {
            setShowAuthModal(true);
            setCallbackUrl(`/blogs/${post.auth_blog_id}`);
          } else {
            router.push(
              {
                pathname: `/blogs/${post.auth_blog_id}`,
                query: {
                  blog_id: post.auth_blog_id,
                  blog_title: decodeHTMLEntities(post.title),
                  // Add other relevant details as needed
                },
              },
              `/blogs/${post.auth_blog_id}`, // This is the URL that will be shown in the browser
              { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
            );
          }
        }
      }
      className={cn(
        "group bg-white relative rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all border border-gray-200 flex flex-col h-full",
        mounted && "animate-fade-in"
      )}
      style={{ animationDelay: `${index * 75}ms` }}
    >
      {(getAccountType()===ACCOUNT_TYPE.CREATOR||getAccountType()===ACCOUNT_TYPE.ADMIN) &&<div className="absolute z-10 top-2 right-2">
          <Badge className={`rounded-3xl capitalize ${post?.status==="draft"?"bg-gray-500 hover:bg-gray-600":"bg-green-100 text-green-700 hover:text-green-700 hover:bg-green-600"}`}>{post?.status}</Badge>
        </div>}
      {post.image && (
        <div className="overflow-hidden">
          <Image
            src={imageSrc}
            alt={post.title}
            width={0}
            height={0}
            onError={handleImageError}
            sizes="100vw"
            className={`w-full h-48 ${
              imageSrc === fallbackUrl ? "object-contain" : "object-cover"
            } transition-transform duration-300 group-hover:scale-105 cursor-pointer`}
          />
        </div>
      )}

      <div className="p-3 flex-grow flex flex-col cursor-pointer">
        
        <div
          onClick={(e: any) => {
            e.stopPropagation();
            e.preventDefault();
            getAccountType() !== ACCOUNT_TYPE.CREATOR &&
              router.push(  `/creator/${slugify(post?.creator_name,post?.creator_id)}`);
            
          }}
          className="flex items-center mb-1 mt-1"
        >
          <Avatar className="w-9 h-9 rounded-full mr-2">
            <AvatarImage
              src={post.creator_profile_picture}
              alt={post.creator_name}
            />
            <AvatarFallback className="capitalize">
              {post.creator_name?.[0] || "ABC"}
            </AvatarFallback>
          </Avatar>
          <span className="text-[12px] hover:text-red-600 text-[#676F7B] font-medium">
            {post.creator_name}
          </span>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="text-[16px] font-semibold mb-0 line-clamp-1 text-ellipsis break-words text-[#202020] cursor-pointer">
                {decodeHTMLEntities(post.title)}
              </div>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-500 max-w-[500px] p-2">
            <div className="max-w-fit text-wrap break-words">
              
              {decodeHTMLEntities(post.title)}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <p className="text-gray-600 text-sm mb-2 flex-grow line-clamp-2 break-words text-ellipsis">
                {post.short_description}
              </p>
            </TooltipTrigger>
            <TooltipContent className="bg-gray-500 max-w-[500px] p-2">
              <div className="max-w-fit text-wrap break-words">
                {post.short_description}
              </div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>

        {options.filter(
          (item: any) => post.category_id.includes(item.category_id)
          //@ts-ignore
        ).length > 0 && (
          <div className="mt-auto">
            <span className="text-xs font-bold px-0 py-1 text-primary-default uppercase">
              {/* {post.category_id[0]} */}
              {
                options.filter(
                  (item: any) => post.category_id.includes(item.category_id)
                  //@ts-ignore
                )?.[0]?.label
              }
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogCard;
