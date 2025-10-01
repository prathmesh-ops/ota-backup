import React, { useEffect, useState } from "react";
import Image from "next/image";
import { Star } from "lucide-react";
import { useRouter } from "next/router";
import { Tooltip, TooltipProvider } from "react-tooltip";
import { useGlobal } from "@/context/gloabl-context";
import ConfirmationPopup from "../channel/ConfirmationPopup";
import LoginAsPopup from "../model/LoginAsPopup";
import tippy from "tippy.js";
import { Dialog } from "../ui/dialog";
import { formatText, slugify } from "@/utils/text_utils";

interface Channel {
  id: number;
  creator_id: number;
  name: string;
  description: string;
  membership_fee: number;
  privacy_type: string;
  allow_reviews: boolean;
  publish_reviews: boolean;
  tags: string[];
  thumbnail_url: string | null;
  views: number;
  revenue: number;
  unique_url: string;
  is_unlisted: boolean;
  created_at: string;
  updated_at: string;
  video_count: string;
  category?: string;
  rating?: number;
  average_rating?: any;
  creator_name?: any;
  membership_count?: any;
  members_count?: any;
  is_purchased?: any;
  purchased_amount?: any;
}

interface ChannelCardProps {
  channel: Channel;
  isComingFromProfile?: boolean;
}

const ChannelCard: React.FC<ChannelCardProps> = ({
  channel,
  isComingFromProfile = false,
}) => {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { account_type } = useGlobal();
  const [channelId, setChannelId] = useState<any>(null);

  const {
    id,
    name,
    video_count,
    views,
    membership_fee,
    tags,
    average_rating = 0,
    privacy_type,
    thumbnail_url, // Ensure thumbnail_url can be null
    creator_name,
    membership_count,
    members_count,
    is_purchased,
    purchased_amount,
  } = channel;
  const router = useRouter();

  // const fallbackUrl = "/images/ontrack_logo.png";
  const fallbackUrl = "/images/ontrack_logo.png"; // Online placeholder image URL

  // Helper function to validate the URL
  const validateUrl = (url: string | null): string => {
    if (!url) return fallbackUrl; // Use fallback if null
    // Check if the URL is absolute
    if (url.startsWith("http://") || url.startsWith("https://")) {
      return url;
    }
    // If it's not absolute, return the fallback
    return fallbackUrl;
  };

  const [imageSrc, setImageSrc] = useState(validateUrl(thumbnail_url));
  useEffect(() => {
    tippy(`#channel-name-${id}`, {
      content: name || "Channel Name",
      placement: "top",
      maxWidth: "none",
    });
  }, [name]);
  const handleImageError = () => {
    setImageSrc(fallbackUrl);
  };
  const rowChannelClick = (ptype: any) => {
    if (!account_type && channel?.privacy_type === "private") {
      setShowAuthModal(true);
    } else {
      if (isComingFromProfile == false) {
        router.push(
          {
            pathname: `/channel/${slugify(channel.name,channel.id)}`,
            query: {
              channel_id: channel.id,
              channel_name: channel.name,

              // Add other relevant details as needed
            },
          },
          `/channel/${slugify(channel.name,channel.id)}` // This is the URL that will be shown in the browser
          // { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      } else {
        router.push(
          {
              
            pathname: `/creator/${slugify(channel?.creator_name,channel?.creator_id)}/channel/${slugify(channel.name,channel.id)}`,
            query: {
              channel_id: channel.id,
              channel_name: channel.name,

              // Add other relevant details as needed
            },
          },
          `/creator/${slugify(channel?.creator_name,channel?.creator_id)}/channel/${slugify(channel.name,channel.id)}` // This is the URL that will be shown in the browser
          // { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
        );
      }
    }
  };
  
  const tooltipId = `tags-tooltip-${id}`;
  return (
    <>
      <>
        <div
          className={`bg-transparent rounded-lg overflow-hidden w-full h-[350px] !mr-0 relative`}
        >
          <div className="relative !mr-0 overflow-hidden rounded-2xl">
            <div
              className="h-48 cursor-pointer"
              onClick={() => rowChannelClick(privacy_type)}
            >
              <Image
                src={imageSrc}
                alt="Channel Thumbnail"
                className={`w-full h-full ${
                  imageSrc === fallbackUrl ? "object-contain" : "object-cover"
                }`}
                width={256}
                height={190}
                onError={handleImageError}
              />
            </div>
            {tags && (
              <div className="absolute top-2 right-2 flex flex-row gap-1 items-center">
                <div className=" bg-[#D71E3A] text-[#F3F4F6] text-[11px] rounded-3xl px-2 py-1 capitalize flex flex-row gap-[2px]">
                  <div>{tags && tags[0]}</div>
                  {tags && tags.length - 1 >= 1 && (
                    <div
                      data-tooltip-id={tooltipId}
                      className="font-semibold text-[12px] "
                    >
                      {" "}
                      +{tags.length - 1}{" "}
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="absolute bottom-1 right-1 bg-[#00000059] text-white text-xs rounded-3xl px-2 py-1">
              <div className="flex items-center gap-x-1">
                <span>
                  <Star className="text-[#FFD540] fill-[#FFD540] w-[19px] h-[19px]" />
                </span>
                <span className="text-white text-[14px]">
                  {average_rating?.toFixed(1) || 0}
                </span>
              </div>
            </div>
          </div>
          <div className={`py-4 flex flex-col justify-between gap-y-[7px]`}>
            <div
              id={`channel-name-${id}`}
              onClick={() => rowChannelClick(privacy_type)}
              className="max-w-[80%] text-[18px] font-semibold text-[#202020] overflow-hidden text-ellipsis line-clamp-1 w-full cursor-pointer hover:text-blue-600"
            >
              {name}
            </div>
            {creator_name && (
              <div className="text-[13px] text-[#444444]">
                by{" "}
                <span
                  onClick={() => router.push(`/creator/${channel.creator_id}`)}
                  className="hover:text-blue-800 cursor-pointer"
                >
                  {creator_name}
                </span>
              </div>
            )}
            <p className="text-[#444444] text-[16px] font-medium">
              {video_count} Videos <span className="text-[#999999]"> | </span>{" "}
              {membership_count
                ? Number(membership_count) === 0
                  ? 0
                  : Number(membership_count) < 1000
                  ? Number(membership_count).toFixed(0)
                  : (Number(membership_count) / 1000).toFixed(0) + "k"
                : Number(members_count) === 0
                ? 0
                : Number(members_count) < 1000
                ? Number(members_count).toFixed(0)
                : (Number(members_count) / 1000).toFixed(0) + "k"}{" "}
              Members
            </p>
            <p className="text-[#202020] text-[18px] font-semibold">
              ${is_purchased ? purchased_amount : membership_fee}
            </p>
          </div>
        </div>
        {tags && tags.length > 1 && (
          <div className="absolute top-2 right-2 z-[10]">
            <div className="absolute">
              <Tooltip
                id={tooltipId}
                style={{
                  backgroundColor: "white",
                  fontSize: "11px",
                  borderRadius: "10px",
                  opacity: "0 important",
                }}
                place="right-start"
                className="!shadow-xl !opacity-1"
              >
                <div className="flex flex-col gap-1">
                  {tags &&
                    tags.slice(1).map((tag, index) => (
                      <span
                        key={tag + index}
                        className="bg-[#D71E3A] text-[#F3F4F6] text-[11px] rounded-3xl px-2 py-1 capitalize text-center"
                      >
                        {tag}
                      </span>
                    ))}
                </div>
              </Tooltip>
            </div>
          </div>
        )}
      </>
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setShowModal={setShowModal}
        setType={setType}
        callbackUrl={
          isComingFromProfile
            ? `/creator/${slugify(channel?.creator_name,channel?.creator_id)}/channel/${slugify(channel.name,channel.id)}`
            : `/channel/${slugify(channel.name,channel.id)}`
        }
      />
      <LoginAsPopup
        callbackUrl={
          isComingFromProfile
            ? `/creator/${slugify(channel?.creator_name,channel?.creator_id)}/channel/${slugify(channel.name,channel.id)}`
            : `/channel/${slugify(channel.name,channel.id)}`
        }
        closeIcon={() => setShowModal(false)}
        method="Signup"
        open={showModal}
      />
    </>
  );
};

export default ChannelCard;
