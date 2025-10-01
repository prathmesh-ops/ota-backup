import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { CheckCircle, ArrowRight } from "lucide-react";

interface EnterpriseSuccessDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EnterpriseSuccessDialog({
  open,
  onOpenChange,
}: EnterpriseSuccessDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-6">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100 focus:outline-none">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl sm:text-2xl font-semibold mt-4">
            Email Sent Successfully!
          </DialogTitle>
          <DialogDescription className="text-center text-base pt-2">
            Thank you for your interest in our Enterprise Plan. Our team will review your request and get back to you within 24-48 business hours.
          </DialogDescription>
        </DialogHeader>
        {/* <div className="space-y-4 py-2">
          <div className="rounded-lg border p-4 bg-blue-50">
            <p className="text-sm text-blue-800 font-medium">
              While you wait, you might want to check out our resources on enterprise solutions and case studies.
            </p>
          </div>
        </div> */}
        
      </DialogContent>
    </Dialog>
  );
}
