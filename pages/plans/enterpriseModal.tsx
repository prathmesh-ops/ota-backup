import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "react-toastify";
import EnterpriseForm from "./enterPriseForm";

interface CreateEnterpriseModalProps {
  isOpen: boolean;
  onClose: any;
  selectedPlan?:any;
  setSelectedPlan?:any;
  refetchPlans?:any;
}

const CreateEnterpriseModal = ({ isOpen, onClose,selectedPlan,setSelectedPlan,refetchPlans }: CreateEnterpriseModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (formData: Record<string, any>) => {
    setIsSubmitting(true);
    
    // Simulate API call
    setTimeout(() => {
      
      toast.success("Enterprise plan created successfully!");
      setIsSubmitting(false);
      onClose();
    }, 1000);
  };
  const closeModal=()=>{
    onClose()
    setSelectedPlan(null)
  }
  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-4xl w-full p-6">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-center">{selectedPlan ? "Update":"Create"} Enterprise Plan</DialogTitle>
        </DialogHeader>
        <EnterpriseForm onSubmit={handleSubmit} refetchPlans={refetchPlans} isSubmitting={isSubmitting} onClose={closeModal} selectedPlan={selectedPlan}/>
      </DialogContent>
    </Dialog>
  );
};

export default CreateEnterpriseModal;