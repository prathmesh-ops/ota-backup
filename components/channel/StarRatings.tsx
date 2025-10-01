import { Star } from "lucide-react";
interface StarRatingProps {
  rating: number;
  onRatingChange: (rating: number) => void;
  disabled?:any;
}
export function StarRating({ rating, onRatingChange,disabled }: StarRatingProps) {
  return (
    <div className="flex gap-7 mt-4">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => onRatingChange(star)}
          className="focus:outline-none"
          disabled={disabled}
        >
          <Star
            className={`w-[46px] h-[45px] transition-colors ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "fill-gray-200 text-gray-200"
            } hover:fill-yellow-400 hover:text-yellow-400`}
          />
        </button>
      ))}
    </div>
  );
}