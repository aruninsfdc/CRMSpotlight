import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { 
  FileEdit, 
  Eye, 
  Calendar, 
  Clock,
  Trash2,
  Edit,
  ExternalLink,
  MoreVertical
} from "lucide-react";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { PostWithAuthorAndCategory } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function MyPostsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: myPosts, isLoading } = useQuery({
    queryKey: ["/api/posts/user", user?.id],
    enabled: !!user,
  });

  const deleteMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest(`/api/posts/${postId}`, { method: "DELETE" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/posts/user", user?.id] });
      toast({
        title: "Success",
        description: "Post deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete post",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Please log in to view your posts</h1>
          <Link href="/api/auth/login">
            <Button>Log In</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="h-6 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const posts = Array.isArray(myPosts) ? myPosts : [];
  const draftPosts = posts.filter((post: PostWithAuthorAndCategory) => !post.published);
  const publishedPosts = posts.filter((post: PostWithAuthorAndCategory) => post.published);
  const pendingPosts = posts.filter((post: PostWithAuthorAndCategory) => post.status === 'pending');

  const PostCard = ({ post }: { post: PostWithAuthorAndCategory }) => (
    <Card className="mb-4 hover:shadow-lg transition-shadow">
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg mb-2">
              <Link href={`/posts/${post.slug}`} className="hover:text-blue-600 transition-colors">
                {post.title}
              </Link>
            </CardTitle>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {formatDistanceToNow(new Date(post.createdAt!), { addSuffix: true })}
              </div>
              <div className="flex items-center gap-1">
                <Eye className="h-4 w-4" />
                {post.viewCount} views
              </div>
              {post.category && (
                <Badge variant="secondary">{post.category.name}</Badge>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge 
              variant={post.published ? "default" : post.status === "pending" ? "outline" : "secondary"}
            >
              {post.published ? "Published" : post.status === "pending" ? "Pending" : "Draft"}
            </Badge>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                  <Link href={`/posts/${post.slug}`}>
                    <ExternalLink className="h-4 w-4 mr-2" />
                    View Post
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href={`/edit-post/${post.id}`}>
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Post
                  </Link>
                </DropdownMenuItem>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete Post
                    </DropdownMenuItem>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your post.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={() => deleteMutation.mutate(post.id)}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardHeader>
      {post.excerpt && (
        <CardContent>
          <p className="text-gray-600 line-clamp-2">{post.excerpt}</p>
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Posts</h1>
          <p className="text-gray-600 mt-2">
            Manage your blog posts and track their status
          </p>
        </div>
        <Link href="/write-post">
          <Button>
            <FileEdit className="h-4 w-4 mr-2" />
            Write New Post
          </Button>
        </Link>
      </div>

      <Tabs defaultValue="all" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all">
            All Posts ({posts.length})
          </TabsTrigger>
          <TabsTrigger value="published">
            Published ({publishedPosts.length})
          </TabsTrigger>
          <TabsTrigger value="pending">
            Pending ({pendingPosts.length})
          </TabsTrigger>
          <TabsTrigger value="drafts">
            Drafts ({draftPosts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          {posts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FileEdit className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
                <p className="text-gray-600 mb-4">
                  Start sharing your CRM expertise with the community
                </p>
                <Link href="/write-post">
                  <Button>Write Your First Post</Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div>
              {posts.map((post: PostWithAuthorAndCategory) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="published" className="mt-6">
          {publishedPosts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Eye className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No published posts</h3>
                <p className="text-gray-600">
                  Your published posts will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div>
              {publishedPosts.map((post: PostWithAuthorAndCategory) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="pending" className="mt-6">
          {pendingPosts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Clock className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pending posts</h3>
                <p className="text-gray-600">
                  Posts awaiting admin approval will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div>
              {pendingPosts.map((post: PostWithAuthorAndCategory) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="drafts" className="mt-6">
          {draftPosts.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <FileEdit className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-semibold mb-2">No drafts</h3>
                <p className="text-gray-600">
                  Your draft posts will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div>
              {draftPosts.map((post: PostWithAuthorAndCategory) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}