import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PostCard } from "@/components/post-card";
import { InlinePostCreator } from "@/components/inline-post-creator";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { BookOpen, Search, ArrowRight, Calendar, Star, User, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { format } from "date-fns";
import type { PostWithAuthorAndCategory } from "@shared/schema";

export default function Home() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Fetch all published posts for public display
  const { data: postsData, isLoading } = useQuery({
    queryKey: ["/api/posts", "published"],
    queryFn: async () => {
      const response = await fetch('/api/posts?status=approved&published=true&limit=100');
      if (!response.ok) throw new Error('Failed to fetch posts');
      const data = await response.json();
      return data;
    },
  });

  // Fetch featured posts
  const { data: featuredPosts } = useQuery({
    queryKey: ["/api/posts", "featured"],
    queryFn: async () => {
      const response = await fetch('/api/posts?featured=true&status=approved&published=true&limit=6');
      if (!response.ok) throw new Error('Failed to fetch featured posts');
      const data = await response.json();
      return data.posts as PostWithAuthorAndCategory[];
    },
  });

  // Fetch top-rated posts
  const { data: topRatedPostsData } = useQuery({
    queryKey: ['/api/posts/top-rated'],
    queryFn: async () => {
      const response = await fetch('/api/posts/top-rated');
      if (!response.ok) throw new Error('Failed to fetch top-rated posts');
      return response.json();
    },
  });

  // Filter posts based on search and category
  const allPosts = postsData?.posts || [];
  const filteredPosts = allPosts.filter((post: PostWithAuthorAndCategory) => {
    const matchesSearch = search === "" || 
      post.title.toLowerCase().includes(search.toLowerCase()) ||
      post.excerpt?.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === "all" || post.categoryId === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section */}
      <section className="gradient-hero text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-5xl font-bold mb-6">CRM Spotlight</h1>
          <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto">
            Your premier destination for CRM insights, thought leadership, and industry expertise. 
            Discover the latest trends, strategies, and stories from CRM professionals worldwide.
          </p>
          <div className="max-w-md mx-auto relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-white/60" />
            <Input
              placeholder="Search articles..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/60"
            />
          </div>
        </div>
      </section>

      {/* Featured Posts Section */}
      {featuredPosts && featuredPosts.length > 0 && (
        <section className="py-12 bg-muted/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-foreground">Featured Articles</h2>
              <Button variant="outline" onClick={() => window.location.href = '/blogs'}>
                View All <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {featuredPosts.slice(0, 6).map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* All Posts Section */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-3">
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-3xl font-bold text-foreground">Latest CRM Insights</h2>
                <div className="flex items-center space-x-4">
                  <Badge variant={selectedCategory === "all" ? "default" : "outline"} 
                    className="cursor-pointer" 
                    onClick={() => setSelectedCategory("all")}>
                    All
                  </Badge>
                  <Badge variant={selectedCategory === "guides" ? "default" : "outline"} 
                    className="cursor-pointer" 
                    onClick={() => setSelectedCategory("guides")}>
                    Guides
                  </Badge>
                  <Badge variant={selectedCategory === "news" ? "default" : "outline"} 
                    className="cursor-pointer" 
                    onClick={() => setSelectedCategory("news")}>
                    News
                  </Badge>
                </div>
              </div>

              {/* Inline Post Creator */}
              <InlinePostCreator />

              {/* Posts Grid */}
              {isLoading ? (
                <div className="grid gap-6 md:grid-cols-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-64 w-full" />
                  ))}
                </div>
              ) : filteredPosts.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                    No articles found
                  </h3>
                  <p className="text-muted-foreground">
                    {search ? `No articles match "${search}"` : "Check back soon for new CRM insights"}
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredPosts.map((post: PostWithAuthorAndCategory) => (
                    <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <div className="md:flex">
                        {/* Image Section */}
                        {post.imageUrl && (
                          <div className="md:w-1/3">
                            <img
                              src={post.imageUrl}
                              alt={post.title}
                              className="w-full h-48 md:h-full object-cover"
                            />
                          </div>
                        )}
                        
                        {/* Content Section */}
                        <CardContent className={`p-6 ${post.imageUrl ? 'md:w-2/3' : 'w-full'}`}>
                          <div className="flex items-center gap-2 mb-3">
                            {post.category && (
                              <Badge variant="secondary" className="text-xs">
                                {post.category.name}
                              </Badge>
                            )}
                            <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Calendar className="h-3 w-3" />
                              {format(new Date(post.createdAt || Date.now()), "MMM d, yyyy")}
                            </div>
                          </div>
                          
                          <Link href={`/posts/${post.id}`} className="block group">
                            <h3 className="text-xl font-semibold mb-2 group-hover:text-primary transition-colors line-clamp-2">
                              {post.title}
                            </h3>
                          </Link>
                          
                          <p className="text-muted-foreground mb-4 line-clamp-3">
                            {post.excerpt || post.content.slice(0, 150) + "..."}
                          </p>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="flex items-center gap-1 text-sm">
                                <User className="h-4 w-4 text-muted-foreground" />
                                <Link 
                                  href={`/users/${post.author.id}`}
                                  className="text-muted-foreground hover:text-primary"
                                >
                                  {post.author?.firstName && post.author?.lastName 
                                    ? `${post.author.firstName} ${post.author.lastName}`
                                    : post.author?.email || "Unknown Author"
                                  }
                                </Link>
                              </div>
                              
                              <div className="flex items-center gap-1 text-sm text-muted-foreground">
                                <Star className="h-4 w-4 fill-current" />
                                <span>{post.averageRating?.toFixed(1) || "0.0"}</span>
                                <span>({post.ratingCount || 0})</span>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-1 text-sm text-muted-foreground">
                              <Eye className="h-4 w-4" />
                              <span>{post.viewCount || 0}</span>
                            </div>
                          </div>
                        </CardContent>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <div className="sticky top-8 space-y-6">
                {/* Top Rated Posts */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4 flex items-center">
                      ⭐ Top Rated Articles
                    </h3>
                    {topRatedPostsData?.posts?.length > 0 ? (
                      <div className="space-y-4">
                        {topRatedPostsData.posts.slice(0, 5).map((post: PostWithAuthorAndCategory) => (
                          <div key={post.id} className="border-b border-border last:border-0 pb-3 last:pb-0">
                            <a 
                              href={`/posts/${post.id}`}
                              className="block hover:text-primary transition-colors"
                            >
                              <h4 className="font-medium text-sm line-clamp-2 mb-1">
                                {post.title}
                              </h4>
                              <div className="flex items-center justify-between text-xs text-muted-foreground">
                                <span>⭐ {post.averageRating?.toFixed(1) || 'N/A'}</span>
                                <span>{post.ratingCount || 0} ratings</span>
                              </div>
                            </a>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">No highly rated articles yet.</p>
                    )}
                  </CardContent>
                </Card>

                {/* CRM Resources */}
                <Card>
                  <CardContent className="p-6">
                    <h3 className="text-lg font-semibold mb-4">CRM Resources</h3>
                    <div className="space-y-3">
                      <Button variant="ghost" className="w-full justify-start" onClick={() => window.location.href = '/jobs'}>
                        Job Opportunities
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => window.location.href = '/resources'}>
                        Resource Library
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => window.location.href = '/community'}>
                        Community Hub
                      </Button>
                      <Button variant="ghost" className="w-full justify-start" onClick={() => window.location.href = '/events'}>
                        Events & Training
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}