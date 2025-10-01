import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";
interface PurchaseMinutesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void>;
}
const PurchaseMinutesModal = ({
  isOpen,
  onClose,
  onConfirm,
}: PurchaseMinutesModalProps) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const handlePurchase = async () => {
    try {
      setLoading(true);
      await onConfirm();
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to process purchase. Please try again.",
      });
    } finally {
      setLoading(false);
      onClose();
    }
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 w-full h-full z-50 overflow-y-auto">
      <div className="w-[390px] bg-white rounded-xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 hover:opacity-70 transition-opacity"
        >
          <X className="h-6 w-6 text-gray-400" />
        </button>
        
        <div className="space-y-4 flex flex-col justify-center items-center mt-8 mb-3">
          <div className="h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-10 w-10 text-blue-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          
          <div className="text-2xl text-gray-900 font-semibold text-center px-6">
            Purchase Additional Minutes
          </div>
          
          <div className="text-lg font-semibold text-blue-600 text-center">
            20 Minutes for $5
          </div>
          
          <p className="text-sm text-gray-500 px-8 text-center">
            Need more time? Purchase additional minutes that you can use anytime. 
            This is a one-time purchase that will be added to your available minutes.
          </p>
        </div>
        <div className="p-4 flex flex-row justify-center items-center mb-4">
          <Button
            className="w-[350px] bg-blue-600 hover:bg-blue-700 text-white h-[38px]"
            onClick={handlePurchase}
            disabled={loading}
          >
            {loading ? "Processing..." : "Purchase 20 Minutes for $5"}
          </Button>
        </div>
      </div>
    </div>
  );
};
export default PurchaseMinutesModal;