import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Calendar, Sparkles } from "lucide-react";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

interface AiNewsItem {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  imageUrl: string | null;
  topic: string;
  published: boolean;
  featured: boolean;
  generatedAt: Date;
  publishedAt: Date;
}

export default function AiNewsDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  
  const { data: aiNews, isLoading, error } = useQuery<AiNewsItem>({
    queryKey: ['/api/ai-news', slug],
    enabled: !!slug
  });

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto p-6 space-y-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-10 w-32" />
        </div>
        
        <div className="space-y-4">
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-6 w-96" />
          <Skeleton className="h-80 w-full" />
        </div>
        
        <div className="space-y-4">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-3/4" />
        </div>
      </div>
    );
  }

  if (error || !aiNews) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">⚠️ AI News article not found</div>
          <p className="text-muted-foreground mb-6">The article you're looking for doesn't exist or has been removed.</p>
          <Link href="/ai-news">
            <Button>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to AI News
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Back Button */}
      <div className="flex items-center gap-4">
        <Link href="/ai-news">
          <Button variant="outline" size="sm" data-testid="button-back-ai-news">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to AI News
          </Button>
        </Link>
      </div>

      {/* Article Header */}
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="p-8 space-y-6">
          {/* Topic Badge */}
          <Badge variant="outline" className="w-fit">
            {aiNews.topic}
          </Badge>

          {/* Title */}
          <h1 className="text-4xl font-bold leading-tight" data-testid="title-ai-news-detail">
            {aiNews.title}
          </h1>

          {/* Metadata */}
          <div className="flex items-center gap-6 text-sm text-muted-foreground py-4 border-y">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4" />
              Published {format(new Date(aiNews.publishedAt), "MMMM d, yyyy 'at' h:mm a")}
            </div>
            <Badge variant="secondary" className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
              <Sparkles className="h-3 w-3 mr-1" />
              AI Generated
            </Badge>
            {aiNews.featured && (
              <Badge variant="secondary">
                Featured
              </Badge>
            )}
          </div>

          {/* Excerpt */}
          <div className="bg-muted/50 p-6 rounded-lg border-l-4 border-l-blue-200">
            <p className="text-lg leading-relaxed font-medium" data-testid="excerpt-ai-news-detail">
              {aiNews.excerpt}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Featured Image */}
      {aiNews.imageUrl && (
        <Card>
          <CardContent className="p-0">
            <div className="w-full h-96 rounded-lg overflow-hidden">
              <img 
                src={aiNews.imageUrl} 
                alt={aiNews.title}
                className="w-full h-full object-cover"
                data-testid="image-ai-news-detail"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Article Content */}
      <Card>
        <CardContent className="p-8">
          <div 
            className="prose prose-lg max-w-none
              prose-headings:text-foreground prose-headings:font-semibold
              prose-p:text-muted-foreground prose-p:leading-relaxed
              prose-ul:text-muted-foreground prose-li:text-muted-foreground
              prose-strong:text-foreground prose-strong:font-semibold
              prose-a:text-primary prose-a:no-underline hover:prose-a:underline
              prose-h3:text-xl prose-h3:mt-8 prose-h3:mb-4
              prose-h4:text-lg prose-h4:mt-6 prose-h4:mb-3"
            dangerouslySetInnerHTML={{ __html: aiNews.content }}
            data-testid="content-ai-news-detail"
          />
        </CardContent>
      </Card>

      {/* Footer */}
      <Card className="bg-muted/30">
        <CardContent className="p-6 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Sparkles className="h-4 w-4" />
            <span className="text-sm">
              This article was automatically generated by AI to provide the latest CRM industry insights
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            Generated on {format(new Date(aiNews.generatedAt), "MMMM d, yyyy 'at' h:mm a")}
          </div>
        </CardContent>
      </Card>

      {/* Back to News */}
      <div className="text-center pt-8">
        <Link href="/ai-news">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to AI News
          </Button>
        </Link>
      </div>
    </div>
  );
}