import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Facebook, Twitter, Mail, Copy } from "lucide-react";
import { toast } from "react-toastify";

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  shareUrl: string;
}

const ShareModal = ({ isOpen, onClose, shareUrl }: ShareModalProps) => {
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied to clipboard!");
    } catch {
      toast.error("Failed to copy the link. Try again!");
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="p-6">
        <DialogHeader>
          <DialogTitle>Share This Channel</DialogTitle>
        </DialogHeader>
        <div className="flex gap-4 justify-center mt-4">
          <button
            className="flex flex-col items-center"
            onClick={() =>
              window.open(
                `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
                "_blank"
              )
            }
          >
            <Facebook size={24} />
            <span className="text-sm mt-1">Facebook</span>
          </button>
          <button
            className="flex flex-col items-center"
            onClick={() =>
              window.open(
                `https://twitter.com/intent/tweet?url=${encodeURIComponent(
                  shareUrl
                )}`,
                "_blank"
              )
            }
          >
            <Twitter size={24} />
            <span className="text-sm mt-1">Twitter</span>
          </button>
          <button
            className="flex flex-col items-center"
            onClick={() =>
              (window.location.href = `mailto:?subject=Check this out&body=${shareUrl}`)
            }
          >
            <Mail size={24} />
            <span className="text-sm mt-1">Email</span>
          </button>
          <button className="flex flex-col items-center" onClick={handleCopyLink}>
            <Copy size={24} />
            <span className="text-sm mt-1">Copy Link</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShareModal;
