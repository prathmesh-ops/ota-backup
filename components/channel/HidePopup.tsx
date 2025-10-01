import React from "react";
import { AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface DeleteChannelDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: any;
  channelName?: string;
}

const DeleteChannelDialog = ({
  isOpen,
  onClose,
  onConfirm,
  channelName,
}: DeleteChannelDialogProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-xl animate-in zoom-in-95 duration-200">
        <div className="flex items-start gap-4">
          <div className="rounded-full bg-red-100 p-2">
            <AlertTriangle className="w-6 h-6 text-[#ea384c]" />
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">
              Hide Channel?
            </h2>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete {channelName}? All of your data will be permanently
              removed from our servers forever. This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={onClose}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium",
                  "bg-gray-100 text-gray-700 hover:bg-gray-200",
                  "transition-colors duration-200"
                )}
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className={cn(
                  "px-4 py-2 rounded-lg font-medium",
                  "bg-[#ea384c] text-white hover:bg-red-600",
                  "transition-colors duration-200"
                )}
              >
                Hide
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeleteChannelDialog;