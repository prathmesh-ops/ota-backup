import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from 'next/router';
import { CircleAlert } from 'lucide-react';

interface LiveStreamEndedModalProps {
  isOpen: boolean;
  onClose: () => void;
  streamTitle?: string;
  streamName?: string;
}

const LiveStreamEndedModal: React.FC<LiveStreamEndedModalProps> = ({
  isOpen,
  onClose,
  streamTitle = '',
  streamName = '',
}) => {
  const router = useRouter();

  const handleRedirectHome = () => {
    router.push('/');
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] p-6">
        <DialogHeader>
          <div className="flex flex-row w-full justify-center mb-4 mt-2">
            <CircleAlert className="text-[#ea384c] !w-[70px] !h-[70px] !text-[50px]" />
          </div>
          <DialogTitle className="text-[24px] font-semibold text-[#111827] flex flex-row w-full justify-center text-center">
            Live Stream Ended
          </DialogTitle>
          <DialogDescription className="text-[15px] font-medium text-[#4B5563] flex flex-row w-full justify-center items-center text-center">
            {streamTitle ? `"${streamTitle}"` : 'The live stream'} has ended.
            {streamName && ` Stream: ${streamName}`}
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center mt-4">
          <Button 
            onClick={handleRedirectHome}
            className="bg-red-500 hover:bg-red-600 text-white"
          >
            Go to Home
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LiveStreamEndedModal;
