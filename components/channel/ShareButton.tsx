import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Facebook, Instagram, Twitter, Linkedin } from "lucide-react";

const ShareButton = () => {

  const handleShare = (platform: string) => {
    const url = window.location.href;
    let shareUrl = "";

    switch (platform) {
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
        break;
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}`;
        break;
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
        break;
      case "instagram":
        // Instagram doesn't have a direct share URL, so we'll copy the link instead
        navigator.clipboard.writeText(url);
        // toast({
        //   title: "Link copied!",
        //   description: "You can now share this link on Instagram",
        // });
        return;
    }

    if (shareUrl) {
      window.open(shareUrl, "_blank", "width=600,height=400");
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Share2 className="h-4 w-4" />
          Share
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Share Channel</DialogTitle>
        </DialogHeader>
        <div className="flex justify-center gap-6 py-6">
          <button
            onClick={() => handleShare("facebook")}
            className="transform transition-transform hover:scale-110"
          >
            <Facebook className="h-8 w-8 text-[#1877F2]" />
          </button>
          <button
            onClick={() => handleShare("instagram")}
            className="transform transition-transform hover:scale-110"
          >
            <Instagram className="h-8 w-8 text-[#E4405F]" />
          </button>
          <button
            onClick={() => handleShare("twitter")}
            className="transform transition-transform hover:scale-110"
          >
            <Twitter className="h-8 w-8 text-[#1DA1F2]" />
          </button>
          <button
            onClick={() => handleShare("linkedin")}
            className="transform transition-transform hover:scale-110"
          >
            <Linkedin className="h-8 w-8 text-[#0A66C2]" />
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareButton;