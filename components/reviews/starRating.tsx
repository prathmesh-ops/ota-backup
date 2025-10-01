import { Star } from "lucide-react";

interface StarRatingProps {
  rating: number;
  size?: number;
}

export const StarRating = ({ rating, size = 16 }: StarRatingProps) => {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={`${
            star <= rating
              ? "fill-star text-star animate-star-scale"
              : "fill-star-muted text-star-muted"
          } transition-colors duration-200`}
        />
      ))}
    </div>
  );
};