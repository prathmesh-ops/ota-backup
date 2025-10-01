'use client'
import { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast";
import { FaFacebook, FaWhatsapp,  FaLinkedin, FaTelegram, FaPinterest, FaReddit, FaEnvelope } from 'react-icons/fa';
import { FaXTwitter } from "react-icons/fa6";
interface SocialShareProps {
  id?: any;
  url: string;
  title: string;
  imageUrl: string;
  onClose: () => void;
  type: 'channel' | 'video' | 'creator'|'blogs'; // Add the type prop
}

export function SocialShare({ id, url, title, imageUrl, onClose, type }: SocialShareProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const truncateTitle = (title:string, maxLength = 60) => {
    if (!title) return "";
    return title.length > maxLength ? title.slice(0, maxLength - 3) + "..." : title;
  };
  
const truncated = truncateTitle(title);

  const encodedTitle = encodeURIComponent(truncated);
  const encodedImageUrl = encodeURIComponent(imageUrl);
  const encodedUrl = encodeURIComponent(url);

  // Construct the shareable URL based on the type


  const baseUrl = window.location.origin;
  // https://dev-app.ontrackagent.com

  const shareableUrl = `${baseUrl}/${type}/${id}`;
  

  const socialLinks = [
    {
      name: 'Facebook',
      url: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}&quote=${encodedTitle}`,
      icon: FaFacebook,
      color: 'hover:bg-[#1877F2] hover:text-white',
    },
    // {
    //   name: 'WhatsApp',
    //   url: `https://api.whatsapp.com/send?text=${encodedUrl}`,
    //   icon: FaWhatsapp,
    //   color: 'hover:bg-[#25D366] hover:text-white',
    // },
    {
      name: 'Twitter',
      url: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedTitle}&via=OnTrackAgent`,
      icon: FaXTwitter,
      color: 'hover:bg-black hover:text-white',
    },
    {
      name: 'LinkedIn',
      url: `https://www.linkedin.com/shareArticle?url=${encodedUrl}&title=${encodedTitle}`,
      icon: FaLinkedin,
      color: 'hover:bg-[#0A66C2] hover:text-white',
    },
    // {
    //   name: 'Telegram',
    //   url: `https://telegram.me/share/url?url=${encodedUrl}&text=${encodedTitle}`,
    //   icon: FaTelegram,
    //   color: 'hover:bg-[#0088cc] hover:text-white',
    // },
    // {
    //   name: 'Pinterest',
    //   url: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&media=${encodedImageUrl}&description=${encodedTitle}`,
    //   icon: FaPinterest,
    //   color: 'hover:bg-[#E60023] hover:text-white',
    // },
    // {
    //   name: 'Reddit',
    //   url: `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
    //   icon: FaReddit,
    //   color: 'hover:bg-[#FF4500] hover:text-white',
    // },
    // {
    //   name: 'Email',
    //   url: `mailto:?subject=${encodedTitle}&body=${encodedUrl}`,
    //   icon: FaEnvelope,
    //   color: 'hover:bg-[#333333] hover:text-white',
    // },
  ];

  const handleShare = (socialUrl: string, e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(socialUrl, '_blank');
  };

  const handleCopyUrl = async (e: React.MouseEvent) => {
    e.stopPropagation();

    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      toast({
        title: "Link copied!",
        description: "The URL has been copied to your clipboard.",
        duration: 2000,
      });

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (err) {
      toast({
        title: "Failed to copy",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  const handleModalClick = (e: React.MouseEvent) => {
    e.stopPropagation();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      setIsOpen(open);
      if (!open) {
        onClose();
      }
    }}>
      <DialogContent
        className="max-w-md mx-auto p-6 rounded-xl shadow-lg bg-white dark:bg-gray-900 overflow-hidden"
        onClick={handleModalClick}
      >
        <DialogHeader className=''>
          <DialogTitle className="text-center text-2xl font-bold mb-1 mx-auto ">
            Share {type.charAt(0).toUpperCase() + type.slice(1)}
          </DialogTitle>
        </DialogHeader>
        <div className="text-center space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Share on your social media channels
          </p>

          <div className="flex justify-center gap-4 overflow-auto min-h-fit py-3 px-2">
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <button
                  key={social.name}
                  onClick={(e) => handleShare(social.url, e)}
                  className={cn(
                    "p-3 rounded-full transition-all duration-300 transform hover:scale-110",
                    "bg-gray-100 dark:bg-gray-800",
                    social.color
                  )}
                  aria-label={`Share on ${social.name}`}
                >
                  <social.icon className="w-5 h-5" />
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6">
            <div className="flex items-center gap-2 p-3 bg-gray-100 dark:bg-gray-800 rounded-lg">
              <input
                type="text"
                value={shareableUrl}
                readOnly
                className="flex-1 bg-transparent text-sm outline-none text-gray-600 dark:text-gray-300 rounded-full"
              />
              <button
                onClick={handleCopyUrl}
                className={cn(
                  "flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-300",
                  "text-sm font-medium",
                  copied
                    ? "bg-green-500 text-white"
                    : "bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600"
                )}
                aria-label="Copy URL"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
