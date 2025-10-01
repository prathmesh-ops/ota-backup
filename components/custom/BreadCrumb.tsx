//@ts-nocheck

import React, { useEffect, useState } from "react";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
  BreadcrumbPage,
} from "@/components/ui/breadcrumb";
import { useRouter } from "next/router";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../ui/tooltip";
import { useHasMounted } from "@/customHooks/hasMounted";
import { extractIdFromSlug } from "@/utils/text_utils";
import { getFormattedName } from "@/utils/text_utils";

// const initialRouteNameMap: Record<string, string> = {
//   "/": "Home",
//   "/admin/courses": "Admin Courses",
//   "/admin/courses/index": "Courses List",
//   "/auth/forgot-password": "Forgot Password",
//   "/auth/login": "Login",
//   "/auth/reset-password": "Reset Password",
//   "/auth/signup": "Signup",
//   "/auth/success-message": "Success Message",
//   "/auth/verify-email": "Verify Email",
//   "/channel": "Channel List",
//   "/channels": "Channels",
//   "/video-creator-dashboard": "Dashboard",
//   "/profile": "Profile",
//   "/profile/index": "Profile Overview",
//   "/profile/app": "Profile App",
//   "/update-profile": "Update Profile",
//   "/video/list": "Video List",
//   "/creator": "Creator",
//   "/video": "Video",
//   "/view_more": "View More",
//   "/search_result": "Search Result"
// };

const initialRouteNameMap: Record<string, string> = {
  "/": "Home",
  "/admin/courses": "Admin Courses",
  "/admin/courses/index": "Courses List",
  "/auth/forgot-password": "Forgot Password",
  "/auth/login": "Login",
  "/auth/reset-password": "Reset Password",
  "/auth/signup": "Signup",
  "/auth/success-message": "Success Message",
  "/auth/verify-email": "Verify Email",
  "/channel/[channel_id]": "Channel Details",
  "/channel": "Channel List",
  "/channels": "Channels",
  "/video-creator-dashboard": "Dashboard",
  "/profile": "Profile",
  "/profile/index": "Profile Overview",
  "/profile/app": "Profile App",
  "/update-profile": "Update Profile",
  "/video/list": "Video List",
  "/channel/[channel_id]/video/[id]": "Video Details",
  "/creator/[id]": "Creator Details",
  "/view-more": "View More",
  "/search_result": "Search Result",
  "/creator": "Creator",
  "/video": "Video",
  "/view_more": "View More",
  "/my_library": "My Library",
  "/accounts": "Accouts",
  "/admin/creator-details/[profile_id]": "Profile Details",
  "/admin/creator-details/[profile_id]/channels": "Channels",
  "/admin/creator-details/[profile_id]/channels/[profile_channel_id]":
    "Creator Channels Deatils",
  "/admin/accounts": "Admin",
  "/blogs": "Blogs",
};
const BreadCrumb = ({ className }: { className?: string }) => {
  const router = useRouter();

  // Get the current path (similar to useLocation)
  const [homeHref, setHomeHref] = useState("/");
  const [routeNameMap, setRouteNameMap] = useState(initialRouteNameMap);
  const [accountType, setAccountType] = useState("");
  // Extract query parameters from URL
  const {
    channel_id,
    channel_name,
    video_id,
    video_name,
    creator_id,
    creator_name,
    profile_id,
    profile_name,
    pathToShow,
    profile_channel_id,
    profile_channel_name,
    profile_video_id,
    profile_video_name,
    channel_profile_name,
    channel_profile_id,
    video_profile_id,
    video_profile_name,
    watcher_id,
    watcher_name,
    series_id,
    series_name,
    playList_video_id,
    playList_video_name,
    blog_id,
    blog_title,
    admin_video_name,
    admin_video_id,
    admin_channel_name,

    admin_channel_profile_name,
    admin_video_profile_name,
    admin_video_profile_id,
    admin_profile_channel_id,
    admin_profile_channel_name,
    admin_profile_description,
    admin_profile_video_name,
    admin_profile_video_id,
    admin_profile_id,
    admin_profile_name,
    admin_channel_profile_id,

    admin_watcher_name,
    admin_watcher_id,
    admin_series_id,
    admin_series_name,
    admin_channel_id,
    admin_channel_series_id,
    admin_channel_series_name,
  } = router.query;

  const pathnames = router.asPath.split("/").filter((x) => x);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUserDataString = localStorage.getItem("userInfo");
      const accountType = localStorage.getItem("account_type");

      const userData = storedUserDataString
        ? JSON.parse(storedUserDataString)
        : null;
      setHomeHref(
        accountType === ACCOUNT_TYPE?.CREATOR
          ? "/video-creator-dashboard"
          : accountType === ACCOUNT_TYPE?.ADMIN
          ? "/admin/accounts"
          : "/"
      );

      setAccountType(accountType || "");
    }
  }, []);
  const capitalizeFirstLetter = (str: string): string => {
    if (!str) return str;
    return str.charAt(0).toUpperCase() + str.slice(1);
  };

  const setInLocalStorage = (
    channel_profile_name: string,
    profileKey: string
  ) => {
    const capitalizedName = capitalizeFirstLetter(channel_profile_name);
    localStorage.setItem(profileKey, capitalizedName);
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (channel_id && channel_name && !series_id) {
        const channelKey = `/channel/${channel_name}`;
        setInLocalStorage(channel_name, channelKey);
      }
      if (blog_id && blog_title) {
        const blogKey = `/blogs/${blog_id}`;
        setInLocalStorage(blog_title, blogKey);
      }
      if (video_id && video_name) {
        const videoKey = `/video/${video_name}`;
        setInLocalStorage(video_name, videoKey);
      }
      if (admin_video_id && admin_video_name) {
        const videoKey = ` /admin/channel/${admin_channel_id}/video/${admin_video_id}`;
        setInLocalStorage(admin_video_name, videoKey);
      }
      if (creator_id && creator_name) {
        const creatorKey = `/creator/${creator_name}`;
        setInLocalStorage(creator_name, creatorKey);
      }
      if (admin_profile_id && admin_profile_name) {
        const profileKey = `/admin/creator-details/${admin_profile_id}`;
        setInLocalStorage(admin_profile_name, profileKey);
      }
      if (admin_profile_channel_id && admin_profile_channel_name) {
        const profileKey = `/admin/creator-details/${admin_profile_id}/channels/${admin_profile_channel_id}`;
        setInLocalStorage(admin_profile_channel_name, profileKey);
      }
      if (admin_video_profile_id && admin_profile_video_name) {
        const profileKey = `/admin/creator-details/${admin_profile_id}/channels/${admin_profile_channel_id}/video/${admin_video_profile_id}`;
        setInLocalStorage(admin_profile_video_name, profileKey);
      }
      if (admin_channel_profile_id && admin_channel_profile_name) {
        const profileKey = `/admin/channel/${admin_channel_profile_id}`;
        setInLocalStorage(admin_channel_profile_name, profileKey);
      }
      if (admin_video_profile_id && admin_video_profile_name) {
        const profileKey = `/admin/channel/${admin_video_profile_id}`;
        setInLocalStorage(admin_video_profile_name, profileKey);
      }
      if (admin_watcher_id && admin_watcher_name) {
        const profileKey = `/admin/watcher-details/${admin_watcher_id}`;
        setInLocalStorage(admin_watcher_name, profileKey);
      }
      if (
        admin_channel_series_id &&
        admin_channel_series_name &&
        profile_channel_id &&
        profile_channel_name
      ) {
        const profileKey = `/admin/channel/${profile_channel_id}/playlist/${admin_channel_series_id}`;
        setInLocalStorage(admin_channel_series_name, profileKey);
      }

      if (
        (series_id && series_name) ||
        (admin_series_id && admin_series_name)
      ) {
        if (admin_profile_channel_id) {
          const profileKey = `/admin/creator-details/${admin_profile_id}/channels/${admin_profile_channel_id}/playlist/${admin_series_id}`;
          setInLocalStorage(admin_series_name, profileKey);
        } else if (channel_id) {
          const profileKey = `/channel/${channel_id}/playlist/${series_id}`;
          setInLocalStorage(series_name, profileKey);
          localStorage.setItem("series_id", series_id);
        }
      }
    }
  }, [
    channel_id,
    channel_name,
    video_id,
    video_name,
    creator_id,
    creator_name,
    profile_id,
    profile_name,
    profile_channel_id,
    profile_channel_name,
    profile_video_id,
    profile_video_name,
    channel_profile_id,
    channel_profile_name,
    video_profile_id,
    video_profile_name,
    watcher_id,
    watcher_name,
    series_id,
    series_name,
    playList_video_id,
    playList_video_name,
    blog_id,
    blog_title,
    admin_video_name,
    admin_video_id,
    admin_channel_name,

    admin_channel_profile_id,
    admin_channel_profile_name,
    admin_video_profile_name,
    admin_video_profile_id,
    admin_profile_channel_id,
    admin_profile_channel_name,
    admin_profile_description,
    admin_profile_video_name,
    admin_profile_video_id,
    admin_profile_id,
    admin_profile_name,
    admin_channel_profile_id,
    admin_channel_profile_name,
    admin_watcher_name,
    admin_watcher_id,
    admin_series_id,
    admin_series_name,
    admin_channel_series_id,
    admin_channel_series_name,
  ]);
  const getRouteName = (path: string): string => {
    // Strip out query parameters
    const basePath = path.split("?")[0];
    if (initialRouteNameMap[basePath]) return initialRouteNameMap[basePath];

    // Handle dynamic routes
    if (basePath.startsWith("/channel/")) {
      const parts = basePath.split("/");
      if (parts.length === 3) {
        const channelId = getFormattedName(parts[2]);

        return channelId;
        const channelName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/channel/${channelId}`)
            : null;
        if (channelName) return channelName;

        return channel_id === channelId
          ? (channel_name
              ? (channel_name as string)
              : (channel_name as string)) || "Channel Details"
          : "Channel Details";
      } else if (parts.length === 5) {
        const channelId = parts[2];
        const videoId = parts[4];
        const series_id =
          typeof window !== "undefined"
            ? localStorage.getItem(`series_id`)
            : null;
        if (series_id) {
          return getFormattedName(videoId);
          const videoNameStored =
            typeof window !== "undefined"
              ? localStorage.getItem(
                  `/channel/${channelId}/playlist/${videoId}`
                )
              : null;
          if (videoNameStored) return videoNameStored;

          return videoId === series_id
            ? (series_name as string) || "PlayList Details"
            : "PlayList Details";
        } else {
          return getFormattedName(videoId);

          const videoNameStored =
            typeof window !== "undefined"
              ? localStorage.getItem(`/video/${videoId}`)
              : null;
          if (videoNameStored) return videoNameStored;

          return videoId === video_id
            ? (video_name as string) || "Video Details---"
            : "Video Details++++";
        }
      } else if ((parts.length === 4 && parts[3] === "video") || "playlist") {
        return "";
      }
    }
    if (basePath.startsWith("/blogs/")) {
      const parts = basePath.split("/");

      if (parts.length === 3) {
        const channelId = parts[2];
        const channelName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/blogs/${channelId}`)
            : null;
        if (channelName) return channelName;

        return blog_id === channelId
          ? (blog_title ? (blog_title as string) : (blog_title as string)) ||
              "New"
          : "New";
      } else if (parts.length === 4) {
        const channelId = parts[3];
        const editText = parts[2];
        const channelName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/blogs/${channelId}`)
            : null;

        if (channelName) return channelName;

        return blog_id === channelId
          ? (blog_title ? (blog_title as string) : (blog_title as string)) ||
            editText === "edit"
            ? "Edit"
            : "New"
          : editText === "edit"
          ? "Edit"
          : "New";
      }
    }
    if (basePath.startsWith("/video/")) {
      const parts = basePath.split("/");

      if (parts.length === 3) {
        const videoId = getFormattedName(parts[2]);
        return videoId;

        const creatorName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/video/${videoId}`)
            : null;
        if (creatorName) return creatorName;

        return video_id === videoId
          ? (creator_name ? (video_name as string) : (video_name as string)) ||
              "Video Details"
          : "Video Details";
      }
    }

    if (basePath.startsWith("/creator/")) {
      const parts = basePath.split("/");
      if (parts.length === 3) {
        const creatorId = getFormattedName(parts[2]);
        return creatorId;

        const creatorName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/creator/${creatorId}`)
            : null;
        if (creatorName) return creatorName;

        return creator_id === creatorId
          ? (creator_name
              ? (creator_name as string)
              : (creator_name as string)) || "Creator Details"
          : "Creator Details";
      } else if (parts.length === 5) {
        const creatorId = parts[2];
        const channelId = parts[4];
        return getFormattedName(channelId);

        const channelName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/channel/${channelId}`)
            : null;
        if (channelName) return channelName;

        return channel_id === channelId
          ? (channel_name as string) || "Channel Details"
          : "Channel Details";
      } else if (parts.length === 7) {
        const creatorId = parts[2];
        const channelId = parts[4];
        const videoId = parts[6];
        return getFormattedName(videoId) || "Video Details";

        const videoNameStored =
          typeof window !== "undefined"
            ? localStorage.getItem(`/video/${videoId}`)
            : null;
        if (videoNameStored) return videoNameStored;

        return video_id === videoId
          ? (video_name as string) || "Video Details"
          : "Video Details";
      }
    }
    if (basePath.includes("/admin/channel")) {
      const parts = basePath.split("/");
      if (parts.length === 4) {
        const channelID = parts[3];
        const creatorName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/admin/channel/${channelID}`)
            : null;
        if (creatorName) return creatorName;

        return admin_channel_profile_id === channelID
          ? (admin_channel_profile_name
              ? (getFormattedName(admin_channel_profile_name) as string)
              : (getFormattedName(admin_channel_profile_name) as string)) ||
              "Creator Details"
          : "Creator Details";
      } else if (parts.length === 6) {
        const channelID = parts[3];
        const videoId = parts[5];
        if (router.pathname.includes("playlist")) {
          const creatorName =
            typeof window !== "undefined"
              ? localStorage.getItem(
                  `/admin/channel/${channelID}/playlist/${videoId}`
                )
              : null;
          if (creatorName) return getFormattedName(creatorName);

          return admin_channel_series_id === videoId
            ? (admin_channel_series_name
                ? (admin_channel_series_name as string)
                : (admin_channel_series_name as string)) || "Creator Details"
            : "Creator Details";
        } else {
          const creatorName =
            typeof window !== "undefined"
              ? localStorage.getItem(
                  `/admin/channel/${channelID}/video/${videoId}`
                )
              : null;
          if (creatorName) return getFormattedName(creatorName);

          return admin_video_profile_id === videoId
            ? (admin_video_profile_name
                ? (admin_video_profile_name as string)
                : (admin_video_profile_name as string)) || "Creator Details"
            : "Creator Details";
        }
      }
    }
    if (basePath.includes("/admin/watcher-details/")) {
      const parts = basePath.split("/");
      if (parts.length === 4) {
        const channelID = parts[3];
        const creatorName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/admin/watcher-details/${channelID}`)
            : null;
        if (admin_watcher_name) return creatorName;

        return admin_watcher_id === channelID
          ? (admin_watcher_name
              ? (admin_watcher_name as string)
              : (admin_watcher_name as string)) || "Creator Details"
          : "Creator Details";
      } else if (parts.length === 6) {
        const channelID = parts[3];
        const videoId = parts[5];

        const creatorName =
          typeof window !== "undefined"
            ? localStorage.getItem(
                `/admin/channel/${channelID}/video/${videoId}`
              )
            : null;
        if (creatorName) return creatorName;

        return admin_video_profile_id === videoId
          ? (admin_video_profile_name
              ? (admin_video_profile_name as string)
              : (admin_video_profile_name as string)) || "Creator Details"
          : "Creator Details";
      }
    }
    if (basePath.startsWith("/admin/creator-details")) {
      const parts = basePath.split("/");
      if (parts.length === 4) {
        const creatorId = parts[3];
        const creatorName =
          typeof window !== "undefined"
            ? localStorage.getItem(`/admin/creator-details/${creatorId}`)
            : null;
        if (creatorName) return creatorName;

        return admin_profile_id === creatorId
          ? (admin_profile_name
              ? (admin_profile_name as string)
              : (admin_profile_name as string)) || "Creator Details"
          : "Creator Details";
      } else if (parts.length === 5) {
        const creatorId = parts[3];
        const channelId = parts[4];

        const channelName =
          typeof window !== "undefined"
            ? localStorage.getItem(
                `/admin/creator-details/${creatorId}/channels`
              )
            : null;
        if (channelName) return channelName;

        return channel_id === channelId
          ? (channel_name as string) || "Channels"
          : "Channels";
      } else if (parts.length === 6) {
        const creatorId = parts[3];
        const channelId = parts[5];

        const videoNameStored =
          typeof window !== "undefined"
            ? localStorage.getItem(
                `/admin/creator-details/${creatorId}/channels/${channelId}`
              )
            : null;
        if (videoNameStored) return videoNameStored;

        return admin_profile_channel_id === channelId
          ? (admin_profile_channel_name as string) || "Channel Details"
          : "Channel Details";
      } else if (parts.length === 8) {
        const creatorId = parts[3];
        const channelId = parts[5];
        const videoId = parts[7];
        const videoNameStored =
          typeof window !== "undefined"
            ? localStorage.getItem(
                `/admin/creator-details/${creatorId}/channels/${channelId}/playlist/${videoId}`
              )
            : null;
        if (videoNameStored) return videoNameStored;
        return admin_series_id == videoId
          ? (admin_series_name as string) || "Channel Details"
          : "Channel Details";
      }
    }

    return basePath;
  };

  if (
    !router.pathname.startsWith("/channel") &&
    !router.pathname.startsWith("/creator") &&
    !router.pathname.startsWith("/search_result") &&
    !router.pathname.startsWith("/video") &&
    !router.pathname.startsWith("/view_more") &&
    !router.pathname.startsWith("/my_library") &&
    !router.pathname.startsWith("/admin") &&
    !router.pathname.startsWith("/blogs")
  ) {
    return null;
  }

  return (
    <div
      className={`w-full bg-[#1C1C1C] border border-[#374151] border-l-0 border-r-0 py-1 z-10`}
    >
      <Breadcrumb
        className={`${
          router.pathname === "/blogs/[id]" &&
          accountType === ACCOUNT_TYPE?.CREATOR
            ? "max-w-[1620px]"
            : accountType === ACCOUNT_TYPE?.CREATOR
            ? "max-w-7xl"
            : "max-w-[1500px]"
        } mx-auto bg-transparent ${className}`}
      >
        <BreadcrumbList className="ml-[2rem] justify-start items-center pr-8">
          <BreadcrumbItem>
            <BreadcrumbLink
              href={homeHref}
              onClick={(e) => {
                e.preventDefault();
                router.push(homeHref);
              }}
              className="text-[#D71E3A] font-normal text-[14px] hover:text-red-600"
            >
              {homeHref === "/video-creator-dashboard"
                ? "Dashboard"
                : homeHref === "/admin-accounts"
                ? "Admin"
                : "Home"}
            </BreadcrumbLink>
          </BreadcrumbItem>
          {pathnames.map((value: any, index: any) => {
            const to = `/${pathnames.slice(0, index + 1).join("/")}`;
            const routeName = getRouteName(to);
            if (
              (accountType !== ACCOUNT_TYPE?.CREATOR &&
                (routeName === "Channel List" ||
                  routeName === "Creator" ||
                  routeName === "Video"||
                  routeName?.includes("/") )) ||
              (getAccountType() === ACCOUNT_TYPE.CREATOR &&
                (routeName === "Edit" || routeName === "New"))
            ) {
              return null;
            }
            if (routeName) {
              return (
                <React.Fragment key={to}>
                  <BreadcrumbSeparator className="!text-white" />
                  <BreadcrumbItem>
                    {index === pathnames.length - 1 ? (
                      <BreadcrumbPage className="text-white line-clamp-1 md:w-[500px] w-full text-ellipsis font-normal text-[14px] capitalize">
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <span className="text-white cursor-pointer">
                                {routeName}
                              </span>
                            </TooltipTrigger>
                            <TooltipContent
                              side="bottom"
                              className="bg-gray-500 max-w-[500px] p-2"
                            >
                              <div className="max-w-fit text-wrap break-words">
                                {routeName}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </BreadcrumbPage>
                    ) : (
                      <BreadcrumbLink
                        href={to}
                        onClick={(e) => {
                          e.preventDefault();
                          router.push(to);
                        }}
                        className="text-[#D71E3A] line-clamp-1 max-w-[100px] w-full text-ellipsis font-normal text-[14px] hover:text-red-600"
                      >

                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                               <span> {routeName}</span>
                            </TooltipTrigger>
                            <TooltipContent
                              side="bottom"
                              className="bg-gray-500 max-w-[500px] p-2"
                            >
                              <div className="max-w-fit text-wrap break-words">
                                {routeName}
                              </div>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </BreadcrumbLink>
                    )}
                  </BreadcrumbItem>
                </React.Fragment>
              );
            }
            return null;
          })}
        </BreadcrumbList>
      </Breadcrumb>
    </div>
  );
};
export default BreadCrumb;
