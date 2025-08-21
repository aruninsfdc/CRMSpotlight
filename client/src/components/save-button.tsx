import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

interface SaveButtonProps {
  postId: string;
}

export function SaveButton({ postId }: SaveButtonProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Check if post is saved
  const { data: saveStatus } = useQuery({
    queryKey: ["/api/posts", postId, "saved"],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}/saved`);
      if (!response.ok) throw new Error("Failed to check save status");
      return response.json() as Promise<{ isSaved: boolean }>;
    },
  });

  // Save/unsave mutation
  const saveMutation = useMutation({
    mutationFn: async (shouldSave: boolean) => {
      if (shouldSave) {
        await apiRequest(`/api/posts/${postId}/save`, "POST", undefined);
      } else {
        await apiRequest(`/api/posts/${postId}/save`, "DELETE", undefined);
      }
    },
    onSuccess: (_, shouldSave) => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId, "saved"] });
      queryClient.invalidateQueries({ queryKey: ["/api/saved-posts"] });
      
      toast({
        title: shouldSave ? "Post saved" : "Post unsaved",
        description: shouldSave 
          ? "You can find this post in your saved posts" 
          : "Post removed from your saved posts",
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
        description: "Failed to save/unsave post",
        variant: "destructive",
      });
    },
  });

  const isSaved = saveStatus?.isSaved || false;

  const handleSaveToggle = () => {
    saveMutation.mutate(!isSaved);
  };

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleSaveToggle}
      disabled={saveMutation.isPending}
      className="flex items-center space-x-2"
    >
      {isSaved ? (
        <BookmarkCheck className="h-4 w-4 text-primary" />
      ) : (
        <Bookmark className="h-4 w-4" />
      )}
      <span>{isSaved ? "Saved" : "Save"}</span>
    </Button>
  );
}