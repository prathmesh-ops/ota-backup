import React, { useState, useEffect, useRef } from "react";
import { Input } from "./ui/input";
import {
  SearchIcon,
  VideoIcon,
  UserCircle,
  Monitor,
  Loader2,
  XCircle,
} from "lucide-react";
import axios from "axios";
import { useRouter } from "next/router";
import { cn } from "@/lib/utils";
import Api from "@/services/ApiServices";
import ConfirmationPopup from "./channel/ConfirmationPopup";
import { useGlobal } from "@/context/gloabl-context";
import LoginAsPopup from "./model/LoginAsPopup";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { formatText, slugify } from "@/utils/text_utils";

const SearchComponent = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { account_type } = useGlobal();
  const [callbackUrl, setCallbackUrl] = useState<any>(null);

  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (searchQuery.trim() === "") {
        setSearchResults([]);
        setIsOpen(false);
        return;
      }
      setLoading(true);
      setIsOpen(true);
      try {
        const result = await Api.globalSearchResult(searchQuery, 1, 10);

        const response = result;
        const mixedResults = [
          ...response.data.videos.map((video: any) => ({
            ...video,
            type: "video",
          })),
          ...response.data.channels.map((channel: any) => ({
            ...channel,
            type: "channel",
          })),
          ...response.data.creators.map((creator: any) => ({
            ...creator,
            type: ACCOUNT_TYPE?.CREATOR,
          })),
        ];
        mixedResults.sort(() => 0.5 - Math.random());
        setSearchResults(mixedResults);
      } catch (error) {

      } finally {
        setLoading(false);
      }
    };
    const timeoutId = setTimeout(() => {
      fetchResults();
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const renderIcon = (type: string) => {
    switch (type) {
      case "video":
        return <VideoIcon className="w-4 h-4" />;
      case "channel":
        return <Monitor className="w-4 h-4" />;
      case ACCOUNT_TYPE?.CREATOR:
        return <UserCircle className="w-4 h-4" />;
      default:
        return null;
    }
  };

  const handleEnterKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && searchQuery.trim().length > 0) {
      router.push({
        pathname: "/search_result",
        query: { type: "globalSearch", search: searchQuery.trim() },
      });
      setIsOpen(false); // Close the dropdown
    }
  };

  const handleResultClick = (result: any) => {
    setIsOpen(false); // Close the dropdown
    if (result.type === "video") {
      rowVideoClick(result);
    } else if (result.type === "channel") {
      rowChannelClick(result);
    } else if (result.type === ACCOUNT_TYPE?.CREATOR) {
      rowCreatorClick(result);
    }
  };

  const rowVideoClick = (video: any) => {
    const queryParams: any = {
      video_id: video?.id,
      video_name: video?.title,
    };
    router.push(
      {
        pathname: `/video/${slugify(video.title,video.id)}`,
        query: queryParams,
      },
      `/video/${slugify(video.title,video.id)}`,
      { shallow: true }
    );
  };

  const rowChannelClick = (channel: any) => {
    if (channel?.privacy_type !== "public" && account_type === "") {
      setShowAuthModal(true);
      setCallbackUrl(`/channel/${slugify(channel.name,channel.id)}`);
    } else {
      router.push(
        {
          pathname: `/channel/${slugify(channel.name,channel.id)}`,
          query: {
            channel_id: channel.id,
            channel_name: channel.name,
          },
        },
        `/channel/${slugify(channel.name,channel.id)}`,
        { shallow: true }
      );
    }
  };

  const rowCreatorClick = (creator: any) => {
    
    router.push(
      {
        pathname: `/creator/${slugify(creator?.name,creator?.id)}`,
        query: {
          creator_id: creator.id,
          creator_name: creator.name,
        },
      },
      `/creator/${slugify(creator?.name,creator?.id)}`,
      { shallow: true }
    );
  };

  const clearInput = () => {
    setSearchQuery("");
    setSearchResults([]);
    setIsOpen(false);
  };

  return (
    <div className="relative 2xl:min-w-[450px] max-w-[385px]" ref={dropdownRef}>
      <div className="relative flex items-center">
        <SearchIcon className="absolute left-3 w-4 h-4 text-gray-400" />
        <Input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyPress={handleEnterKeyPress}
          placeholder="Search "
          className="pl-10 bg-[#212121] border-gray-700 text-gray-100 placeholder:text-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
        />
        {searchQuery && (
          <XCircle
            className="absolute right-3 w-4 h-4 text-gray-400 cursor-pointer"
            onClick={clearInput}
          />
        )}
      </div>
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#212121] rounded-lg shadow-lg border border-gray-700 overflow-hidden transition-all duration-200 z-50">
          {loading ? (
            <div className="flex items-center justify-center p-4">
              <Loader2 className="w-6 h-6 text-red-600 animate-spin" />
            </div>
          ) : searchResults.length > 0 ? (
            <div className="max-h-[400px] overflow-y-auto">
              {searchResults.map((result: any) => (
                <div
                  key={result.id}
                  className="flex items-center gap-3 p-3 hover:bg-gray-800 transition-colors duration-200 cursor-pointer group"
                  onClick={() => handleResultClick(result)}
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-800 group-hover:bg-gray-700 flex items-center justify-center text-gray-400 group-hover:text-gray-300 transition-colors duration-200">
                    {renderIcon(result.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-100 truncate">
                      {result.type === "video" ? result.title : result.name}
                    </p>
                    <p className="text-xs text-gray-400 capitalize">
                      {result.type}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-4 text-center">
              <p className="text-sm text-gray-400">No results found</p>
            </div>
          )}
        </div>
      )}

      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setShowModal={setShowModal}
        setType={setType}
        callbackUrl={callbackUrl}
      />
      <LoginAsPopup
        callbackUrl={callbackUrl}
        closeIcon={() => setShowModal(false)}
        method="Signup"
        open={showModal}
      />
    </div>
  );
};

export default SearchComponent;
