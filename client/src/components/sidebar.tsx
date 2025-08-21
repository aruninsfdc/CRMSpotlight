import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { PostForm } from "@/components/post-form";
import { Plus, Settings, Shield, Bookmark } from "lucide-react";
import { Link } from "wouter";
import type { Category } from "@shared/schema";

interface SidebarProps {
  selectedCategoryId: string;
  onCategoryChange: (categoryId: string) => void;
}

export function Sidebar({ selectedCategoryId, onCategoryChange }: SidebarProps) {
  const { user } = useAuth();
  
  const { data: categories, isLoading } = useQuery({
    queryKey: ["/api/categories"],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json() as Promise<Category[]>;
    },
  });

  return (
    <aside className="lg:w-64 space-y-6">
      {/* Navigation */}
      <Card>
        <CardHeader>
          <CardTitle>Navigation</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <Link href="/saved-posts">
              <Button variant="ghost" className="w-full justify-start">
                <Bookmark className="h-4 w-4 mr-2" />
                Saved Posts
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>

      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-6 w-full" />
              ))}
            </div>
          ) : (
            <ul className="space-y-2">
              <li>
                <button
                  onClick={() => onCategoryChange("")}
                  className={`w-full text-left text-sm hover:text-primary ${
                    selectedCategoryId === "" ? "text-primary font-medium" : "text-muted-foreground"
                  }`}
                >
                  All Posts
                </button>
              </li>
              {categories?.map((category) => (
                <li key={category.id}>
                  <button
                    onClick={() => onCategoryChange(category.id)}
                    className={`w-full text-left text-sm hover:text-primary ${
                      selectedCategoryId === category.id ? "text-primary font-medium" : "text-muted-foreground"
                    }`}
                  >
                    {category.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Create Post */}
      <Card>
        <CardHeader>
          <CardTitle>Create Content</CardTitle>
        </CardHeader>
        <CardContent>
          <PostForm
            trigger={
              <Button className="w-full">
                <Plus className="h-4 w-4 mr-2" />
                Write New Post
              </Button>
            }
          />
          {!user?.isAdmin && (
            <p className="text-xs text-muted-foreground mt-2">
              Your post will be reviewed by an admin before being published.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Admin Panel (Admin Only) */}
      {user?.isAdmin && (
        <Card className="bg-accent/10 border-accent/20">
          <CardHeader>
            <CardTitle className="text-accent">Admin Panel</CardTitle>
          </CardHeader>
          <CardContent>
            <Link href="/admin">
              <Button 
                variant="outline" 
                className="w-full border-accent text-accent hover:bg-accent/10"
              >
                <Shield className="h-4 w-4 mr-2" />
                Admin Panel
              </Button>
            </Link>
          </CardContent>
        </Card>
      )}
    </aside>
  );
}
