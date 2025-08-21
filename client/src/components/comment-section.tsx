import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { MessageCircle, ThumbsUp, Reply } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import type { CommentWithAuthor } from "@shared/schema";

interface CommentSectionProps {
  postId: string;
}

interface CommentItemProps {
  comment: CommentWithAuthor;
  postId: string;
  level?: number;
}

function CommentItem({ comment, postId, level = 0 }: CommentItemProps) {
  const [isReplying, setIsReplying] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const replyMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest('POST', `/api/posts/${postId}/comments`, {
        content,
        parentId: comment.id,
      });
    },
    onSuccess: () => {
      toast({
        title: "Reply posted",
        description: "Your reply has been posted successfully.",
      });
      setReplyContent("");
      setIsReplying(false);
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId, "comments"] });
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
        description: "Failed to post reply. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleReplySubmit = () => {
    if (!replyContent.trim()) return;
    replyMutation.mutate(replyContent);
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Unknown date';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getUserInitials = (author: CommentWithAuthor['author']) => {
    if (author.firstName && author.lastName) {
      return `${author.firstName.charAt(0)}${author.lastName.charAt(0)}`;
    }
    if (author.email) {
      return author.email.charAt(0).toUpperCase();
    }
    return 'U';
  };

  const getUserDisplayName = (author: CommentWithAuthor['author']) => {
    if (author.firstName && author.lastName) {
      return `${author.firstName} ${author.lastName}`;
    }
    if (author.firstName) {
      return author.firstName;
    }
    return author.email || 'Anonymous';
  };

  return (
    <div className={`${level > 0 ? 'ml-8 mt-4' : ''}`}>
      <div className="flex space-x-3">
        <Avatar className="h-8 w-8">
          <AvatarImage src={comment.author.profileImageUrl || ''} alt={getUserDisplayName(comment.author)} />
          <AvatarFallback>{getUserInitials(comment.author)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="bg-muted rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-foreground">{getUserDisplayName(comment.author)}</span>
              <span className="text-sm text-muted-foreground">{formatDate(comment.createdAt)}</span>
            </div>
            <p className="text-foreground">{comment.content}</p>
          </div>
          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
            <button className="hover:text-primary flex items-center space-x-1">
              <ThumbsUp className="h-4 w-4" />
              <span>{comment.likes}</span>
            </button>
            {isAuthenticated && level < 2 && (
              <button 
                className="hover:text-primary flex items-center space-x-1"
                onClick={() => setIsReplying(!isReplying)}
              >
                <Reply className="h-4 w-4" />
                <span>Reply</span>
              </button>
            )}
          </div>

          {/* Reply Form */}
          {isReplying && (
            <div className="mt-4">
              <Textarea
                value={replyContent}
                onChange={(e) => setReplyContent(e.target.value)}
                placeholder="Write a reply..."
                className="mb-2"
                rows={3}
              />
              <div className="flex space-x-2">
                <Button 
                  onClick={handleReplySubmit}
                  disabled={!replyContent.trim() || replyMutation.isPending}
                  size="sm"
                >
                  {replyMutation.isPending ? "Posting..." : "Post Reply"}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setIsReplying(false);
                    setReplyContent("");
                  }}
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Nested Replies */}
          {comment.replies && comment.replies.length > 0 && (
            <div className="mt-4">
              {comment.replies.map((reply) => (
                <CommentItem
                  key={reply.id}
                  comment={reply}
                  postId={postId}
                  level={level + 1}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function CommentSection({ postId }: CommentSectionProps) {
  const [newComment, setNewComment] = useState("");
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: comments, isLoading } = useQuery({
    queryKey: ["/api/posts", postId, "comments"],
    queryFn: async () => {
      const response = await fetch(`/api/posts/${postId}/comments`);
      if (!response.ok) throw new Error('Failed to fetch comments');
      return response.json() as Promise<CommentWithAuthor[]>;
    },
  });

  const commentMutation = useMutation({
    mutationFn: async (content: string) => {
      return await apiRequest('POST', `/api/posts/${postId}/comments`, { content });
    },
    onSuccess: () => {
      toast({
        title: "Comment posted",
        description: "Your comment has been posted successfully.",
      });
      setNewComment("");
      queryClient.invalidateQueries({ queryKey: ["/api/posts", postId, "comments"] });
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
        description: "Failed to post comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleCommentSubmit = () => {
    if (!newComment.trim()) return;
    commentMutation.mutate(newComment);
  };

  return (
    <div className="p-6">
      <h3 className="text-lg font-semibold mb-6 flex items-center">
        <MessageCircle className="h-5 w-5 mr-2" />
        Comments ({comments?.length || 0})
      </h3>

      {/* Comment Form */}
      {isAuthenticated ? (
        <div className="mb-8">
          <Textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Add your comment..."
            className="mb-4"
            rows={4}
          />
          <Button 
            onClick={handleCommentSubmit}
            disabled={!newComment.trim() || commentMutation.isPending}
          >
            {commentMutation.isPending ? "Posting..." : "Post Comment"}
          </Button>
        </div>
      ) : (
        <div className="mb-8 text-center">
          <p className="text-muted-foreground mb-4">Sign in to join the conversation</p>
          <Button onClick={() => window.location.href = '/api/login'}>
            Sign In to Comment
          </Button>
        </div>
      )}

      {/* Comments List */}
      {isLoading ? (
        <div className="space-y-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex space-x-3">
              <Skeleton className="h-8 w-8 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-16 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : comments && comments.length > 0 ? (
        <div className="space-y-6">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} postId={postId} />
          ))}
        </div>
      ) : (
        <div className="text-center py-8">
          <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">No comments yet. Be the first to share your thoughts!</p>
        </div>
      )}
    </div>
  );
}
