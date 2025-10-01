import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import { useRouter } from "next/router";
import tippy from "tippy.js";
import { Dot } from "lucide-react";
import { getRandomGradient } from "@/utils/colour";
import { slugify } from "@/utils/text_utils";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

interface Profile {
  id: number;
  name: string;
  profile_picture: string | null;
  number_of_channels: string | number;
  number_of_videos: string | number;
  unique_categories: string[];
  guideText?: string;
  top_categories?: any;
}

interface ProfileCardProps {
  profile: Profile;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ profile }) => {
  const {
    name,
    number_of_channels,
    number_of_videos,
    unique_categories,
    profile_picture,
    guideText,
    top_categories,
  } = profile;
  const router = useRouter();

  const fallbackUrl = "/images/ontrack_logo.png";
  const rowChannelClick = () => {
    router.push(
      {
        pathname: `/creator/${slugify(name, profile.id)}`,
        query: {
          creator_id: profile.id,
          creator_name: profile.name,

          // Add other relevant details as needed
        },
      },
      `/creator/${slugify(name, profile.id)}`, // This is the URL that will be shown in the browser
      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
    );
  };
  const unique_categories_demo = [
    "Real Estate",
    "Latest Training",
    "Agents",
    "Beginners Guide",
  ];
  useEffect(() => {
    tippy(`#creator-name-${profile.id}`, {
      content: name || "Video Title",
      placement: "top",
      maxWidth: "none",
    });
  }, [profile]);

  const cardGradient = useMemo(() => getRandomGradient(), []); // Generates a unique gradient once per component instance

  //${getRandomGradient()
  return (
    <div className="bg-white rounded-xl border border-[#E8E8E8] overflow-hidden !h-[290px] xl:!w-[290px] w-full !mr-0  flex flex-col  pb-2">
      <div
        key={name}
        className={`relative !mr-0 min-h-[80px] h-[59px] bg-red-200 creator_card_bg }`}
        // style={{ background: cardGradient }} // Apply unique gradient
      >
        <Avatar className="rounded-full mx-auto mt-4 absolute object-contain w-[90px] h-[90px] top-[15px] left-1/2 transform border-2 border-gray-200 bg-gray-50 -translate-x-1/2 cursor-pointer">
          <AvatarImage src={profile_picture as string} alt={name} />
          <AvatarFallback className="bg-[#f3f4f6] text-5xl font-semibold text-[#d4203a]">
            {name[0]}
          </AvatarFallback>
        </Avatar>
        {/* <Image
          src={profile_picture || fallbackUrl}
          alt="Profile Avatar"
          className="rounded-full mx-auto mt-4 absolute object-contain w-[90px] h-[90px] top-[15px] left-1/2 transform border-2 border-gray-200 bg-gray-50 -translate-x-1/2 cursor-pointer"
          width={80}
          height={80}
          onClick={rowChannelClick}
        /> */}
        <h2
          id={`creator-name-${profile.id}`}
          className="text-[16px] absolute top-[125px] left-1/2 -translate-x-1/2 font-bold text-[#202020] cursor-pointer hover:text-blue-600 line-clamp-1 text-ellipsis px-6 w-full text-center capitalize"
          onClick={rowChannelClick}
        >
          {name}
        </h2>
      </div>
      <div className="!mr-0   flex-1 pt-14">
        {" "}
        <div className="text-center pt-[20px] pb-4 !mr-0 flex flex-col gap-[3px] capitalize">
          {/* <p className="text-[#444444] text-[12px] font-inter font-normal tracking-[0.5px] flex flex-row items-center justify-center">
            {number_of_channels} members &nbsp;{" "}
            <Dot className="text-[#444444] w-[14px] h-[14px]" /> &nbsp;{" "}
            {number_of_videos} views
          </p> */}
          <p className="text-[#444444] text-[12px] font-inter font-normal tracking-[0.5px] flex flex-row items-center justify-center">
            {number_of_channels} channels &nbsp;{" "}
            <Dot className="text-[#444444] w-[14px] h-[14px]" /> &nbsp;{" "}
            {number_of_videos} videos
          </p>
        </div>
        <div className="flex justify-center gap-x-2 gap-y-3 mb-4 !mr-0 flex-wrap">
          {top_categories?.length <= 0
            ? ""
            : top_categories?.slice(0, 4)?.map((category: any, index: any) => (
                <p
                  key={index}
                  className="px-3 py-1 bg-gray-200 text-[#383838] font-inter rounded-full text-[11px] font-normal capitalize"
                >
                  {category?.name}
                </p>
              ))}
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;
