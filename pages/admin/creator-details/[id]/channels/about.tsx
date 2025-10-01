import DynamicHTML from "@/components/channel/dynamicHtml";
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import Image from "next/image";
import React, { useEffect, useState } from "react";

const About = ({ creator }: any) => {
  const handleShare = (url: string) => {
    
    if (url) {
      window.open(url, "_blank", "width=600,height=400");
    }
  };

  const [socialPlatforms, setsocialPlatforms] = useState<any>([
    {
      platform: "facebook",
      iconSrc: "/images/social-facebook.png",
      placeholder: "https://www.facebook.com/",
      url: "",
    },
    {
      platform: "instagram",
      iconSrc: "/images/social-instagram.png",
      placeholder: "https://www.instagram.com/",
      url: "",
    },
    {
      platform: "twitter",
      iconSrc: "/images/twitter-logo.png",
      placeholder: "https://www.twitter.com/",
      url: "",
    },
    {
      platform: "youtube",
      iconSrc: "/images/social-youtube.png",
      placeholder: "https://www.youtube.com/",
      url: "",
    },
    {
      platform: "linkedin",
      iconSrc: "/images/social-linkdin.png",
      placeholder: "https://www.linkedin.com/",
      url: "",
    },
  ]);

  useEffect(() => {
    if (creator && creator?.user_social_links) {
      const updatedLinks:any = socialPlatforms.map((platform:any) => {
        const link = creator?.user_social_links.find(
          (link:any) => link?.platform === platform.platform
        );
        return {
          ...platform,
          url: link ? link.url : "",
        };
      });
      setsocialPlatforms(updatedLinks);
    }
  }, [creator]);

  

  const filteredPlatforms:any = socialPlatforms.filter((platform:any) => platform?.url);

  return (
    <div className="px-6 py-4 flex flex-col gap-4 min-h-[300px]">
      <div className="text-black text-[14px] font-medium">
              <DynamicHTML htmlContent={creator?.user_profile?.bio} />
       
      </div>
 
      <div className="flex flex-row items-center gap-4 mt-4">
        {filteredPlatforms.map((platform: any, index: any) => (
          <button
            onClick={() => handleShare(platform.url)}
            className="transform transition-transform hover:scale-110"
            key={index}
          >
            <Image
              src={platform?.iconSrc}
              width={39}
              height={37}
              alt={platform?.platform}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default About;
