import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PostCard } from "@/components/post-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { User, MapPin, Briefcase, Calendar, Globe, Linkedin, Github, Mail, Phone } from "lucide-react";
import { format } from "date-fns";
import type { PostWithAuthorAndCategory } from "@shared/schema";

export default function UserProfile() {
  const { id } = useParams();

  // Fetch user profile
  const { data: user, isLoading: loadingUser } = useQuery({
    queryKey: ["/api/users", id],
    queryFn: async () => {
      const response = await fetch(`/api/users/${id}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("User not found");
        }
        throw new Error("Failed to fetch user profile");
      }
      return response.json();
    },
    enabled: !!id,
  });

  // Fetch user's posts
  const { data: postsData, isLoading: loadingPosts } = useQuery({
    queryKey: ["/api/users", id, "posts"],
    queryFn: async () => {
      const response = await fetch(`/api/users/${id}/posts`);
      if (!response.ok) throw new Error("Failed to fetch user posts");
      return response.json();
    },
    enabled: !!id,
  });

  if (loadingUser) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center">
          <h1 className="text-2xl font-bold mb-4">User Not Found</h1>
          <p className="text-muted-foreground">The user profile you're looking for doesn't exist.</p>
        </div>
        <Footer />
      </div>
    );
  }

  const userPosts = postsData?.posts || [];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start space-x-6">
              <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="h-12 w-12 text-primary" />
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h1 className="text-2xl font-bold">
                    {user.firstName} {user.lastName}
                  </h1>
                  {user.availability && (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      {user.availability}
                    </Badge>
                  )}
                </div>
                
                {user.title && (
                  <p className="text-lg text-muted-foreground mb-2">
                    {user.title}
                    {user.company && ` at ${user.company}`}
                  </p>
                )}
                
                {user.bio && (
                  <p className="text-muted-foreground mb-4">{user.bio}</p>
                )}
                
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  {user.location && (
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {user.location}
                    </div>
                  )}
                  
                  {user.experience && (
                    <div className="flex items-center gap-1">
                      <Briefcase className="h-4 w-4" />
                      {user.experience}
                    </div>
                  )}
                  
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Joined {format(new Date(user.createdAt), "MMMM yyyy")}
                  </div>
                </div>
                
                {/* Contact Links */}
                {(user.website || user.linkedinUrl || user.githubUrl) && (
                  <div className="flex gap-3 mt-4">
                    {user.website && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={user.website} target="_blank" rel="noopener noreferrer">
                          <Globe className="h-4 w-4 mr-1" />
                          Website
                        </a>
                      </Button>
                    )}
                    
                    {user.linkedinUrl && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={user.linkedinUrl} target="_blank" rel="noopener noreferrer">
                          <Linkedin className="h-4 w-4 mr-1" />
                          LinkedIn
                        </a>
                      </Button>
                    )}
                    
                    {user.githubUrl && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={user.githubUrl} target="_blank" rel="noopener noreferrer">
                          <Github className="h-4 w-4 mr-1" />
                          GitHub
                        </a>
                      </Button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Skills Section */}
        {user.skills && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Skills & Expertise</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {user.skills.split(',').map((skill: string, index: number) => (
                  <Badge key={index} variant="secondary">
                    {skill.trim()}
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Posts Section */}
        <Card>
          <CardHeader>
            <CardTitle>
              Posts by {user.firstName} ({userPosts.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loadingPosts ? (
              <div className="grid gap-6 md:grid-cols-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <Skeleton key={i} className="h-64 w-full" />
                ))}
              </div>
            ) : userPosts.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">
                  No published posts yet.
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2">
                {userPosts.map((post: PostWithAuthorAndCategory) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      
      <Footer />
    </div>
  );
}