import { Star } from "lucide-react";

interface RatingDisplayProps {
  rating: number;
  count: number;
  size?: "sm" | "md" | "lg";
}

export function RatingDisplay({ rating, count, size = "md" }: RatingDisplayProps) {
  const roundedRating = Math.round(rating * 2) / 2; // Round to nearest half
  
  const sizeClasses = {
    sm: "text-sm",
    md: "text-base",
    lg: "text-lg",
  };

  const starSizes = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= roundedRating) {
        stars.push(
          <Star key={i} className={`${starSizes[size]} fill-yellow-400 text-yellow-400`} />
        );
      } else if (i - 0.5 === roundedRating) {
        stars.push(
          <div key={i} className="relative">
            <Star className={`${starSizes[size]} text-gray-300`} />
            <div className="absolute inset-0 overflow-hidden w-1/2">
              <Star className={`${starSizes[size]} fill-yellow-400 text-yellow-400`} />
            </div>
          </div>
        );
      } else {
        stars.push(
          <Star key={i} className={`${starSizes[size]} text-gray-300`} />
        );
      }
    }
    return stars;
  };

  if (count === 0) {
    return (
      <div className={`flex items-center space-x-1 ${sizeClasses[size]} text-muted-foreground`}>
        <div className="flex">{renderStars()}</div>
        <span>No ratings yet</span>
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${sizeClasses[size]}`}>
      <div className="flex">{renderStars()}</div>
      <span className="text-muted-foreground">
        {rating.toFixed(1)} ({count} {count === 1 ? 'review' : 'reviews'})
      </span>
    </div>
  );
}
