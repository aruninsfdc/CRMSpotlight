import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Header } from "@/components/header";
import { Sidebar } from "@/components/sidebar";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, Clock, User, Calendar, Eye, Trash2, EyeOff, Plus, Edit, Newspaper } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format } from "date-fns";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useEffect, useState } from "react";
import { NewsForm } from "@/components/news-form";
import { PostForm } from "@/components/post-form";
import { RichPostEditor } from "@/components/rich-post-editor";
import { RichNewsEditor } from "@/components/rich-news-editor";
import { queryClient } from "@/lib/queryClient";

interface PostsResponse {
  posts: any[];
  total: number;
}

interface NewsResponse {
  news: any[];
  total: number;
}

export default function AdminPanel() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [showPostEditor, setShowPostEditor] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [showNewsEditor, setShowNewsEditor] = useState(false);
  const [editingNews, setEditingNews] = useState(null);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  // Check if user is admin
  useEffect(() => {
    if (!isLoading && isAuthenticated && !user?.isAdmin) {
      toast({
        title: "Access Denied",
        description: "Admin access required to view this page.",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, user, toast]);

  const { data: pendingPostsData, isLoading: loadingPending } = useQuery<PostsResponse>({
    queryKey: ['/api/admin/posts/pending'],
    enabled: !!(isAuthenticated && user?.isAdmin),
    retry: false,
  });

  const { data: allPostsData, isLoading: loadingAllPosts } = useQuery<PostsResponse>({
    queryKey: ['/api/admin/posts/all'],
    enabled: !!(isAuthenticated && user?.isAdmin),
    retry: false,
  });

  const { data: newsData, isLoading: loadingNews } = useQuery<NewsResponse>({
    queryKey: ['/api/admin/news'],
    enabled: !!(isAuthenticated && user?.isAdmin),
    retry: false,
  });

  const { data: pendingNewsData, isLoading: loadingPendingNews } = useQuery<NewsResponse>({
    queryKey: ['/api/admin/news/pending'],
    enabled: !!(isAuthenticated && user?.isAdmin),
    retry: false,
  });

  const approveMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/admin/posts/${postId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to approve post');
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/all'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Post Approved",
        description: "The post has been approved and published.",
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
        description: "Failed to approve post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/admin/posts/${postId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to reject post');
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/all'] });
      toast({
        title: "Post Rejected",
        description: "The post has been rejected.",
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
        description: "Failed to reject post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/admin/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to delete post');
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/pending'] });
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/all'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Post Deleted",
        description: "The post has been permanently deleted.",
      });
    },
    onError: (error: any) => {
      console.error("Error deleting post:", error);
      toast({
        title: "Error",
        description: "Failed to delete post. Please try again.",
        variant: "destructive",
      });
    },
  });

  const unpublishMutation = useMutation({
    mutationFn: async (postId: string) => {
      const response = await fetch(`/api/admin/posts/${postId}/unpublish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
      });
      if (!response.ok) throw new Error('Failed to unpublish post');
      return await response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/all'] });
      queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
      toast({
        title: "Post Unpublished",
        description: "The post has been unpublished and is no longer visible to users.",
      });
    },
    onError: (error: any) => {
      console.error("Error unpublishing post:", error);
      toast({
        title: "Error",
        description: "Failed to unpublish post. Please try again.",
        variant: "destructive",
      });
    },
  });

  if (isLoading || !isAuthenticated || !user?.isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="flex">
          <Sidebar selectedCategoryId="" onCategoryChange={() => {}} />
          <main className="flex-1 p-6">
            <div className="text-center py-12">
              <div className="text-muted-foreground">Loading...</div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  const pendingPosts = pendingPostsData?.posts || [];
  const allPosts = allPostsData?.posts || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar selectedCategoryId="" onCategoryChange={() => {}} />
        <main className="flex-1 p-6">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Admin Panel</h1>
                <p className="text-muted-foreground">
                  Manage posts and review content submissions.
                </p>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={() => {
                  setEditingPost(null);
                  setShowPostEditor(true);
                }}>
                  <Plus className="h-4 w-4 mr-2" />
                  New Post
                </Button>
                <Button variant="outline" onClick={() => {
                  setEditingNews(null);
                  setShowNewsEditor(true);
                }}>
                  <Newspaper className="h-4 w-4 mr-2" />
                  New News
                </Button>
              </div>
            </div>

            <Tabs defaultValue="pending" className="w-full professional-tabs">
              <TabsList className="grid w-full grid-cols-5 h-12 bg-transparent p-1 border border-border rounded-lg">
                <TabsTrigger value="pending" className="flex items-center px-4 py-2 rounded-md font-medium text-sm transition-all">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending ({pendingPosts.length})
                </TabsTrigger>
                <TabsTrigger value="all" className="flex items-center px-4 py-2 rounded-md font-medium text-sm transition-all">
                  <User className="h-4 w-4 mr-2" />
                  All Posts ({allPosts.length})
                </TabsTrigger>
                <TabsTrigger value="published" className="flex items-center px-4 py-2 rounded-md font-medium text-sm transition-all">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Published
                </TabsTrigger>
                <TabsTrigger value="news" className="flex items-center px-4 py-2 rounded-md font-medium text-sm transition-all">
                  <Newspaper className="h-4 w-4 mr-2" />
                  News ({newsData?.news?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="pending-news" className="flex items-center px-4 py-2 rounded-md font-medium text-sm transition-all">
                  <Clock className="h-4 w-4 mr-2" />
                  Pending News ({pendingNewsData?.news?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pending">
                <Card className="professional-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Pending Posts ({pendingPosts.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {loadingPending ? (
                  <div className="text-center py-8">
                    <div className="text-muted-foreground">Loading pending posts...</div>
                  </div>
                ) : pendingPosts.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-muted-foreground">No pending posts to review.</div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {pendingPosts.map((post: any) => (
                      <Card key={post.id} className="professional-card border-border">
                        <CardContent className="p-6">
                          <div className="flex justify-between items-start gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-lg font-semibold text-foreground">
                                  {post.title}
                                </h3>
                                <Badge className="status-pending flex items-center gap-1">
                                  <Clock className="h-3 w-3" />
                                  Pending
                                </Badge>
                              </div>
                              
                              <p className="text-muted-foreground mb-4 line-clamp-2">
                                {post.excerpt || post.content.slice(0, 200) + "..."}
                              </p>
                              
                              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center gap-1">
                                  <User className="h-4 w-4" />
                                  {post.author?.firstName && post.author?.lastName 
                                    ? `${post.author.firstName} ${post.author.lastName}`
                                    : post.author?.email || "Unknown Author"
                                  }
                                </div>
                                <div className="flex items-center gap-1">
                                  <Calendar className="h-4 w-4" />
                                  {format(new Date(post.createdAt), "MMM d, yyyy")}
                                </div>
                                {post.category && (
                                  <Badge variant="outline">
                                    {post.category.name}
                                  </Badge>
                                )}
                              </div>
                            </div>
                            
                            <div className="flex gap-2">
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button size="sm" variant="outline">
                                    <Eye className="h-4 w-4 mr-1" />
                                    Preview
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                  <DialogHeader>
                                    <DialogTitle>{post.title}</DialogTitle>
                                    <DialogDescription>
                                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                        <div className="flex items-center gap-1">
                                          <User className="h-4 w-4" />
                                          {post.author?.firstName && post.author?.lastName 
                                            ? `${post.author.firstName} ${post.author.lastName}`
                                            : post.author?.email || "Unknown Author"
                                          }
                                        </div>
                                        <div className="flex items-center gap-1">
                                          <Calendar className="h-4 w-4" />
                                          {format(new Date(post.createdAt), "MMM d, yyyy")}
                                        </div>
                                        {post.category && (
                                          <Badge variant="outline">
                                            {post.category.name}
                                          </Badge>
                                        )}
                                      </div>
                                    </DialogDescription>
                                  </DialogHeader>
                                  <div className="mt-4">
                                    <div className="prose prose-sm max-w-none dark:prose-invert">
                                      {post.content.split('\n').map((paragraph: string, index: number) => (
                                        <p key={index} className="mb-4">
                                          {paragraph}
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                </DialogContent>
                              </Dialog>
                              
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                onClick={() => approveMutation.mutate(post.id)}
                                disabled={approveMutation.isPending || rejectMutation.isPending}
                              >
                                <CheckCircle className="h-4 w-4 mr-1" />
                                Approve
                              </Button>
                              
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                onClick={() => rejectMutation.mutate(post.id)}
                                disabled={approveMutation.isPending || rejectMutation.isPending}
                              >
                                <XCircle className="h-4 w-4 mr-1" />
                                Reject
                              </Button>
                              
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                  >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Delete
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Post</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to permanently delete "{post.title}"? This action cannot be undone.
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
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
              </TabsContent>

              <TabsContent value="all">
                <Card className="professional-card">
                  <CardHeader>
                    <CardTitle>All Posts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {loadingAllPosts ? (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground">Loading all posts...</div>
                      </div>
                    ) : allPosts.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground">No posts found.</div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {allPosts.map((post: any) => (
                          <Card key={post.id} className="professional-card border-border">
                            <CardContent className="p-6">
                              <div className="flex justify-between items-start gap-4">
                                {/* Post Image */}
                                {post.imageUrl && (
                                  <div className="w-24 h-24 flex-shrink-0">
                                    <img
                                      src={post.imageUrl}
                                      alt={post.title}
                                      className="w-full h-full object-cover rounded-md"
                                    />
                                  </div>
                                )}
                                
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-lg font-semibold text-foreground">
                                      {post.title}
                                    </h3>
                                    <Badge variant={
                                      post.status === 'approved' ? 'default' : 
                                      post.status === 'rejected' ? 'destructive' : 'secondary'
                                    }>
                                      {post.status === 'approved' && post.published ? 'Published' : 
                                       post.status === 'approved' ? 'Approved' : 
                                       post.status === 'rejected' ? 'Rejected' : 'Pending'}
                                    </Badge>
                                  </div>
                                  
                                  <p className="text-muted-foreground mb-4 line-clamp-2">
                                    {post.excerpt || post.content.slice(0, 200) + "..."}
                                  </p>
                                  
                                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-1">
                                      <User className="h-4 w-4" />
                                      <button 
                                        onClick={() => setLocation(`/users/${post.author?.id}`)}
                                        className="hover:text-primary hover:underline"
                                      >
                                        {post.author?.firstName && post.author?.lastName 
                                          ? `${post.author.firstName} ${post.author.lastName}`
                                          : post.author?.email || "Unknown Author"
                                        }
                                      </button>
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Calendar className="h-4 w-4" />
                                      {format(new Date(post.createdAt), "MMM d, yyyy")}
                                    </div>
                                    {post.category && (
                                      <Badge variant="outline">
                                        {post.category.name}
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex gap-2">
                                  <Dialog>
                                    <DialogTrigger asChild>
                                      <Button size="sm" variant="outline">
                                        <Eye className="h-4 w-4 mr-1" />
                                        Preview
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                                      <DialogHeader>
                                        <DialogTitle>{post.title}</DialogTitle>
                                        <DialogDescription>
                                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                            <div className="flex items-center gap-1">
                                              <User className="h-4 w-4" />
                                              {post.author?.firstName && post.author?.lastName 
                                                ? `${post.author.firstName} ${post.author.lastName}`
                                                : post.author?.email || "Unknown Author"
                                              }
                                            </div>
                                            <div className="flex items-center gap-1">
                                              <Calendar className="h-4 w-4" />
                                              {format(new Date(post.createdAt), "MMM d, yyyy")}
                                            </div>
                                            {post.category && (
                                              <Badge variant="outline">
                                                {post.category.name}
                                              </Badge>
                                            )}
                                          </div>
                                        </DialogDescription>
                                      </DialogHeader>
                                      <div className="mt-4">
                                        <div className="prose prose-sm max-w-none dark:prose-invert">
                                          {post.content.split('\n').map((paragraph: string, index: number) => (
                                            <p key={index} className="mb-4">
                                              {paragraph}
                                            </p>
                                          ))}
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>

                                  {post.status === 'pending' && (
                                    <>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-green-600 border-green-600 hover:bg-green-50 dark:hover:bg-green-950"
                                        onClick={() => approveMutation.mutate(post.id)}
                                        disabled={approveMutation.isPending || rejectMutation.isPending}
                                      >
                                        <CheckCircle className="h-4 w-4 mr-1" />
                                        Approve
                                      </Button>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                        onClick={() => rejectMutation.mutate(post.id)}
                                        disabled={approveMutation.isPending || rejectMutation.isPending}
                                      >
                                        <XCircle className="h-4 w-4 mr-1" />
                                        Reject
                                      </Button>
                                    </>
                                  )}

                                  {post.status === 'approved' && post.published && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="text-orange-600 border-orange-600 hover:bg-orange-50 dark:hover:bg-orange-950"
                                      onClick={() => unpublishMutation.mutate(post.id)}
                                      disabled={unpublishMutation.isPending}
                                    >
                                      <EyeOff className="h-4 w-4 mr-1" />
                                      Unpublish
                                    </Button>
                                  )}

                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        size="sm"
                                        variant="outline"
                                        className="text-red-600 border-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                                      >
                                        <Trash2 className="h-4 w-4 mr-1" />
                                        Delete
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete Post</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to permanently delete "{post.title}"? This action cannot be undone.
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
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="published">
                <Card className="professional-card">
                  <CardHeader>
                    <CardTitle>Published Posts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <div className="text-muted-foreground">Published posts will be shown here.</div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="news">
                <Card className="professional-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Newspaper className="h-5 w-5" />
                      News Management
                    </CardTitle>
                    <div className="flex gap-2">
                      <Button onClick={() => {
                        setEditingNews(null);
                        setShowNewsEditor(true);
                      }} className="professional-button">
                        <Plus className="h-4 w-4 mr-2" />
                        Add Industry News
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {loadingNews ? (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground">Loading news...</div>
                      </div>
                    ) : !newsData?.news || newsData.news.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground">No news articles found.</div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {newsData.news.map((newsItem: any) => (
                          <Card key={newsItem.id} className="professional-card border-border">
                            <CardContent className="p-6">
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-lg font-semibold text-foreground">
                                      {newsItem.title}
                                    </h3>
                                    <div className="flex gap-2">
                                      {newsItem.featured && (
                                        <Badge className="status-featured">Featured</Badge>
                                      )}
                                      <Badge className={newsItem.published ? "status-published" : "bg-gray-100 text-gray-700"}>
                                        {newsItem.published ? "Published" : "Draft"}
                                      </Badge>
                                    </div>
                                  </div>
                                  {newsItem.imageUrl && (
                                    <div className="mb-3">
                                      <img 
                                        src={newsItem.imageUrl} 
                                        alt={newsItem.title}
                                        className="w-full max-w-xs h-32 object-cover rounded-md border"
                                      />
                                    </div>
                                  )}
                                  <p className="text-muted-foreground mb-2 line-clamp-2">
                                    {newsItem.excerpt || newsItem.content.substring(0, 150) + "..."}
                                  </p>
                                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <User className="h-4 w-4" />
                                      {newsItem.author?.firstName} {newsItem.author?.lastName}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-4 w-4" />
                                      {format(new Date(newsItem.createdAt), "MMM d, yyyy")}
                                    </span>
                                    {newsItem.source && (
                                      <span>Source: {newsItem.source}</span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => {
                                      setEditingNews(newsItem);
                                      setShowNewsEditor(true);
                                    }}
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm">
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete News Article</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete "{newsItem.title}"? This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={async () => {
                                            try {
                                              await apiRequest(`/api/news/${newsItem.id}`, {
                                                method: 'DELETE',
                                              });
                                              toast({
                                                title: "Success",
                                                description: "News article deleted successfully",
                                              });
                                              queryClient.invalidateQueries({ queryKey: ['/api/admin/news'] });
                                            } catch (error) {
                                              console.error('Error deleting news:', error);
                                              toast({
                                                title: "Error",
                                                description: "Failed to delete news article",
                                                variant: "destructive",
                                              });
                                            }
                                          }}
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="pending-news">
                <Card className="professional-card">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="h-5 w-5" />
                      Pending News Approval
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {loadingPendingNews ? (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground">Loading pending news...</div>
                      </div>
                    ) : !pendingNewsData?.news || pendingNewsData.news.length === 0 ? (
                      <div className="text-center py-8">
                        <div className="text-muted-foreground">No pending news articles found.</div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pendingNewsData.news.map((newsItem: any) => (
                          <Card key={newsItem.id} className="professional-card border-border">
                            <CardContent className="p-6">
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <div className="flex items-center gap-2 mb-2">
                                    <h3 className="text-lg font-semibold text-foreground">
                                      {newsItem.title}
                                    </h3>
                                    <Badge className="status-pending">Pending Approval</Badge>
                                  </div>
                                  {newsItem.imageUrl && (
                                    <div className="mb-3">
                                      <img 
                                        src={newsItem.imageUrl} 
                                        alt={newsItem.title}
                                        className="w-full max-w-xs h-32 object-cover rounded-md border"
                                      />
                                    </div>
                                  )}
                                  <p className="text-muted-foreground mb-2 line-clamp-2">
                                    {newsItem.excerpt || newsItem.content.substring(0, 150) + "..."}
                                  </p>
                                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <User className="h-4 w-4" />
                                      {newsItem.author?.firstName} {newsItem.author?.lastName}
                                    </span>
                                    <span className="flex items-center gap-1">
                                      <Calendar className="h-4 w-4" />
                                      {format(new Date(newsItem.createdAt), "MMM d, yyyy")}
                                    </span>
                                    {newsItem.source && (
                                      <span>Source: {newsItem.source}</span>
                                    )}
                                  </div>
                                </div>
                                <div className="flex gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => {
                                      setEditingNews(newsItem);
                                      setShowNewsEditor(true);
                                    }}
                                  >
                                    <Edit className="h-4 w-4 mr-1" />
                                    Edit
                                  </Button>
                                  <Button
                                    size="sm"
                                    onClick={async () => {
                                      try {
                                        const response = await apiRequest(`/api/admin/news/${newsItem.id}/approve`, {
                                          method: 'POST',
                                        });
                                        console.log('Approval response:', response);
                                        toast({
                                          title: "Success",
                                          description: "News approved and published",
                                        });
                                        queryClient.invalidateQueries({ queryKey: ['/api/admin/news/pending'] });
                                        queryClient.invalidateQueries({ queryKey: ['/api/admin/news'] });
                                      } catch (error) {
                                        console.error('Error approving news:', error);
                                        const errorMessage = error instanceof Error ? error.message : "Failed to approve news";
                                        toast({
                                          title: "Error",
                                          description: errorMessage,
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    <CheckCircle className="h-4 w-4 mr-1" />
                                    Approve
                                  </Button>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={async () => {
                                      try {
                                        const response = await apiRequest(`/api/admin/news/${newsItem.id}/reject`, {
                                          method: 'POST',
                                        });
                                        console.log('Rejection response:', response);
                                        toast({
                                          title: "Success",
                                          description: "News rejected",
                                        });
                                        queryClient.invalidateQueries({ queryKey: ['/api/admin/news/pending'] });
                                        queryClient.invalidateQueries({ queryKey: ['/api/admin/news'] });
                                      } catch (error) {
                                        console.error('Error rejecting news:', error);
                                        toast({
                                          title: "Error",
                                          description: "Failed to reject news",
                                          variant: "destructive",
                                        });
                                      }
                                    }}
                                  >
                                    <XCircle className="h-4 w-4 mr-1" />
                                    Reject
                                  </Button>
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="sm">
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>Delete News Article</AlertDialogTitle>
                                        <AlertDialogDescription>
                                          Are you sure you want to delete "{newsItem.title}"? This action cannot be undone.
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                        <AlertDialogAction
                                          onClick={async () => {
                                            try {
                                              await apiRequest(`/api/news/${newsItem.id}`, {
                                                method: 'DELETE',
                                              });
                                              toast({
                                                title: "Success",
                                                description: "News article deleted successfully",
                                              });
                                              queryClient.invalidateQueries({ queryKey: ['/api/admin/news/pending'] });
                                            } catch (error) {
                                              console.error('Error deleting news:', error);
                                              toast({
                                                title: "Error",
                                                description: "Failed to delete news article",
                                                variant: "destructive",
                                              });
                                            }
                                          }}
                                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                        >
                                          Delete
                                        </AlertDialogAction>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>
        </main>
      </div>
      
      {/* Rich Post Editor */}
      <RichPostEditor
        isOpen={showPostEditor}
        onClose={() => {
          setShowPostEditor(false);
          setEditingPost(null);
        }}
        post={editingPost}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/all'] });
          queryClient.invalidateQueries({ queryKey: ['/api/admin/posts/pending'] });
          queryClient.invalidateQueries({ queryKey: ['/api/posts'] });
        }}
      />

      {/* Rich News Editor */}
      <RichNewsEditor
        isOpen={showNewsEditor}
        onClose={() => {
          setShowNewsEditor(false);
          setEditingNews(null);
        }}
        news={editingNews}
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ['/api/admin/news'] });
          queryClient.invalidateQueries({ queryKey: ['/api/admin/news/pending'] });
          queryClient.invalidateQueries({ queryKey: ['/api/news'] });
        }}
      />
    </div>
  );
}