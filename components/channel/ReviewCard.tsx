import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { StarRating } from "./StarRatings";
import { FeedbackTags } from "./FeedbackTags";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import { toast } from "react-toastify";
import Loader from "../common/Loader";
export function ReviewModal({
  open,
  onOpenChange,
  channelId,
  onReviewSubmitted,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  channelId: any;
  onReviewSubmitted: any;
}) {
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const { setRefreshChannel } = useGlobal();
  const handleClose = () => {
    onOpenChange(false);
    setRating(0);
    setDescription("");
    setSelectedTags([]);
  };
  const handleSubmit = async () => {
    setLoading(true);
  if (rating === 0 || selectedTags.length === 0 ) {
      toast.error("Rating and feedback tags is required to submit a review");
      setLoading(false);
      return;
    }
 
    const reviewsData = {
      rating: rating,
      description: description,
      tags: selectedTags,
    };
    const confirmation = await Api.createReviewsForChannel(
      channelId,
      reviewsData
    );
    if (confirmation.status) {
      onReviewSubmitted();
      //@ts-ignore
      // setRefreshChannel((pre:any)=>!pre)
      toast.success("Review submitted!");
      // Reset form
      setRating(0);
      setDescription("");
      setSelectedTags([]);
      onOpenChange(false);
      setLoading(false);
      //@ts-ignore
      setRefreshChannel((prev)=>!prev)
    } else {
      setLoading(false);
    }
  };
  useEffect(() => {}, []);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="!max-w-[424px] !min-w-[424px]">
        <DialogHeader>
          <DialogTitle className="text-[20px] text-[#111827] font-semibold p-4 border-b border-[#D1D5DB]">
            Add Review
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-6 px-4 pb-5">
          <div className="flex justify-center">
            <StarRating
              rating={rating}
              onRatingChange={setRating}
              disabled={loading}
            />
          </div>

          <FeedbackTags
            selectedTags={selectedTags}
            onTagsChange={setSelectedTags}
            disabled={loading}
          />
          <div className="space-y-2">
            <label className="text-[13px] text-[#374151] font-medium">
              Add Description (Optional)
            </label>
            <Textarea
              placeholder="Enter detailed description about channel"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`h-32 border !border-[#D1D5DB] ${
                description.length === 500 ? "border-red-500" : ""
              }`}
              maxLength={500}
              disabled={loading}
            />
            <div className="text-right text-[12px] text-[#6B7280]">
              {description.length}/500 characters
            </div>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              disabled={loading}
              variant="outline"
              onClick={handleClose}
              className=" text-[#374151] text-[14px] font-medium !border-[#D1D5DB] rounded-lg"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-[#DC2626] hover:bg-red-700 text-white text-[14px] font-medium rounded-lg"
              disabled={loading}
            >
              {loading ? "Processing" : "Submit"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
