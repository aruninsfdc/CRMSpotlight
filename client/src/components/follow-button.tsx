import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { UserPlus, UserCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";

interface FollowButtonProps {
  userId: string;
  userName?: string;
}

export function FollowButton({ userId, userName }: FollowButtonProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Don't show follow button for own profile
  if (currentUser && currentUser.id === userId) {
    return null;
  }

  // Check if following
  const { data: followStatus } = useQuery({
    queryKey: ["/api/users", userId, "is-following"],
    queryFn: async () => {
      const response = await fetch(`/api/users/${userId}/is-following`);
      if (!response.ok) throw new Error("Failed to check follow status");
      return response.json() as Promise<{ isFollowing: boolean }>;
    },
  });

  // Follow/unfollow mutation
  const followMutation = useMutation({
    mutationFn: async (shouldFollow: boolean) => {
      if (shouldFollow) {
        await apiRequest(`/api/users/${userId}/follow`, "POST", undefined);
      } else {
        await apiRequest(`/api/users/${userId}/follow`, "DELETE", undefined);
      }
    },
    onSuccess: (_, shouldFollow) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "is-following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users", userId, "follow-counts"] });
      
      toast({
        title: shouldFollow ? "Following" : "Unfollowed",
        description: shouldFollow 
          ? `You are now following ${userName || "this user"}` 
          : `You unfollowed ${userName || "this user"}`,
      });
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
        description: "Failed to follow/unfollow user",
        variant: "destructive",
      });
    },
  });

  const isFollowing = followStatus?.isFollowing || false;

  const handleFollowToggle = () => {
    followMutation.mutate(!isFollowing);
  };

  return (
    <Button
      variant={isFollowing ? "secondary" : "default"}
      size="sm"
      onClick={handleFollowToggle}
      disabled={followMutation.isPending}
      className="flex items-center space-x-2"
    >
      {isFollowing ? (
        <UserCheck className="h-4 w-4" />
      ) : (
        <UserPlus className="h-4 w-4" />
      )}
      <span>{isFollowing ? "Following" : "Follow"}</span>
    </Button>
  );
}