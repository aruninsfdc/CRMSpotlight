import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PostCard } from "@/components/post-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { BookOpen, Users, TrendingUp, BarChart, Star } from "lucide-react";
import type { PostWithAuthorAndCategory } from "@shared/schema";

const blogCategories = [
  { id: "all", name: "All Blogs", icon: BookOpen },
  { id: "beginner-guides", name: "Beginner Guides", icon: Users },
  { id: "advanced-strategies", name: "Advanced Strategies", icon: TrendingUp },
  { id: "crm-analytics", name: "CRM Analytics", icon: BarChart },
  { id: "user-experiences", name: "User Experiences", icon: Star },
];

export default function Blogs() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: posts, isLoading } = useQuery({
    queryKey: ["/api/posts", "blogs", selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === "all" 
        ? "/api/posts?type=blog" 
        : `/api/posts?type=blog&category=${selectedCategory}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch blogs");
      const data = await response.json();
      return data.posts as PostWithAuthorAndCategory[];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <BookOpen className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Thought Leadership</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Discover insights, strategies, and personal stories from CRM professionals and industry experts
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {blogCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.id)}
                className="flex items-center space-x-2"
              >
                <Icon className="h-4 w-4" />
                <span>{category.name}</span>
              </Button>
            );
          })}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : !posts || posts.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2">
              No blog posts yet
            </h2>
            <p className="text-muted-foreground">
              Be the first to share your CRM insights and experiences
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}