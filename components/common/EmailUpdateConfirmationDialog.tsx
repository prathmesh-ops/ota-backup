import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mail } from "lucide-react";

interface EmailUpdateConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  currentEmail: string;
  newEmail: string;
  loading?: boolean;
}

const EmailUpdateConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  currentEmail,
  newEmail,
  loading = false,
}: EmailUpdateConfirmationDialogProps) => {
  const handleCancel = () => {
    if (!loading) {
      onClose();
    }
  };

  const handleConfirm = () => {
    if (!loading) {
      onConfirm();
    }
  };

  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        if (!open && !loading) {
          onClose();
        }
      }}
    >
      <DialogContent 
        className="sm:max-w-[425px] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <DialogHeader className="flex flex-col items-center text-center">
          <div className="rounded-full bg-red-100 p-3 mb-4">
            <Mail className="h-12 w-12 text-red-600" />
          </div>
          <DialogTitle className="text-xl font-semibold">
            Confirm Email Update
          </DialogTitle>
          <DialogDescription className="mt-2 text-center">
            You are about to change your email address. This action will require verification.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <div className="text-sm text-gray-600">
              <span className="font-medium">Current Email:</span>
            </div>
            <div className="p-3 bg-gray-50 rounded-lg text-sm">
              {currentEmail}
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="text-sm text-gray-600">
              <span className="font-medium">New Email:</span>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg text-sm font-medium text-blue-700">
              {newEmail}
            </div>
          </div>
          
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <p className="text-sm text-yellow-800">
              <strong>Important:</strong> You will receive an OTP on your current email address to verify this change.
            </p>
          </div>
        </div>

        <DialogFooter className="flex justify-end space-x-2 pt-4">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirm}
            disabled={loading}
            className="bg-red-600 hover:bg-red-700"
          >
            {loading ? "Processing..." : "Confirm Change"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EmailUpdateConfirmationDialog;
