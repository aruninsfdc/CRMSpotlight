import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";

interface RatingInputProps {
  postId: string;
}

export function RatingInput({ postId }: RatingInputProps) {
  const [hoveredRating, setHoveredRating] = useState(0);
  const [selectedRating, setSelectedRating] = useState(0);
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Get current user's rating
  const { data: currentRating } = useQuery({
    queryKey: ["/api/posts", postId, "ratings", "user"],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}/ratings/user`);
      if (!response.ok) throw new Error('Failed to fetch rating');
      return response.json();
    },
    enabled: isAuthenticated,
  });

  // Set initial rating from user's existing rating
  useState(() => {
    if (currentRating?.rating) {
      setSelectedRating(currentRating.rating);
    }
  });

  const ratingMutation = useMutation({
    mutationFn: async (rating: number) => {
      return await apiRequest('POST', `/api/posts/${postId}/ratings`, { rating });
    },
    onSuccess: () => {
      toast({
        title: "Rating submitted",
        description: "Thank you for rating this post!",
      });
      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId] });
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId, "ratings", "user"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to submit rating. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRatingClick = (rating: number) => {
    setSelectedRating(rating);
    ratingMutation.mutate(rating);
  };

  const renderStars = () => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      const isFilled = i <= (hoveredRating || selectedRating);
      stars.push(
        <button
          key={i}
          type="button"
          className="focus:outline-none"
          onMouseEnter={() => setHoveredRating(i)}
          onMouseLeave={() => setHoveredRating(0)}
          onClick={() => handleRatingClick(i)}
          disabled={ratingMutation.isPending}
        >
          <Star 
            className={`h-6 w-6 transition-colors ${
              isFilled 
                ? 'fill-yellow-400 text-yellow-400' 
                : 'text-gray-300 hover:text-yellow-400'
            }`} 
          />
        </button>
      );
    }
    return stars;
  };

  if (!isAuthenticated) {
    return (
      <div className="text-center">
        <p className="text-sm text-muted-foreground mb-2">Sign in to rate this post</p>
        <Button variant="outline" onClick={() => window.location.href = '/api/login'}>
          Sign In
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center space-y-2">
      <div className="flex space-x-1">
        {renderStars()}
      </div>
      <span className="text-sm text-muted-foreground">
        {hoveredRating ? `Rate ${hoveredRating} star${hoveredRating !== 1 ? 's' : ''}` : 
         selectedRating ? `You rated ${selectedRating} star${selectedRating !== 1 ? 's' : ''}` :
         'Click to rate'}
      </span>
      {ratingMutation.isPending && (
        <span className="text-xs text-muted-foreground">Submitting...</span>
      )}
    </div>
  );
}
