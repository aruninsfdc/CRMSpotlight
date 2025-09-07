import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RatingDisplay } from "@/components/rating-display";
import { MessageCircle, Eye, Calendar, User } from "lucide-react";
import type { PostWithAuthorAndCategory } from "@shared/schema";

interface PostCardProps {
  post: PostWithAuthorAndCategory;
  featured?: boolean;
}

export function PostCard({ post, featured = false }: PostCardProps) {
  const formatDate = (dateString: string | null | Date) => {
    if (!dateString) return 'Unknown date';
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const handleClick = () => {
    window.location.href = `/posts/${post.id}`;
  };

  if (featured) {
    return (
      <Card className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow" onClick={handleClick}>
        {post.imageUrl && (
          <div className="aspect-video">
            <img 
              src={post.imageUrl} 
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <Badge className="bg-primary/10 text-primary">Featured</Badge>
              {post.category && (
                <Badge variant="secondary">{post.category.name}</Badge>
              )}
            </div>
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <User className="h-4 w-4" />
                <span>{post.author.firstName || post.author.email}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Calendar className="h-4 w-4" />
                <span>{formatDate(post.createdAt)}</span>
              </div>
            </div>
          </div>
          
          <h2 className="text-2xl font-bold text-foreground mb-3 hover:text-primary transition-colors">
            {post.title}
          </h2>
          
          {post.excerpt && (
            <p className="text-muted-foreground mb-4">{post.excerpt}</p>
          )}
          
          <div className="flex items-center justify-between">
            <RatingDisplay rating={post.averageRating || 0} count={post.ratingCount || 0} />
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <MessageCircle className="h-4 w-4" />
                <span>{post._count?.comments || 0} comments</span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye className="h-4 w-4" />
                <span>{post.viewCount} views</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="p-6 cursor-pointer hover:shadow-lg transition-shadow" onClick={handleClick}>
      <div className="flex items-start space-x-4">
        {post.imageUrl && (
          <img 
            src={post.imageUrl} 
            alt={post.title}
            className="w-32 h-24 object-cover rounded-lg"
          />
        )}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-2">
              {post.category && (
                <Badge variant="secondary">{post.category.name}</Badge>
              )}
            </div>
            <span className="text-sm text-muted-foreground">{formatDate(post.createdAt)}</span>
          </div>
          
          <h3 className="text-lg font-semibold text-foreground mb-2 hover:text-primary transition-colors">
            {post.title}
          </h3>
          
          {post.excerpt && (
            <p className="text-muted-foreground text-sm mb-3">{post.excerpt}</p>
          )}
          
          <div className="flex items-center justify-between">
            <RatingDisplay rating={post.averageRating || 0} count={post.ratingCount || 0} size="sm" />
            <div className="flex items-center space-x-3 text-xs text-muted-foreground">
              <div className="flex items-center space-x-1">
                <MessageCircle className="h-4 w-4" />
                <span>{post._count?.comments || 0}</span>
              </div>
              <div className="flex items-center space-x-1">
                <Eye className="h-4 w-4" />
                <span>{post.viewCount}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
