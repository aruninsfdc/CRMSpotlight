import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sparkles, Calendar, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { Link } from "wouter";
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

interface AiNewsResponse {
  aiNews: AiNewsItem[];
  total: number;
}

export default function AiNewsPage() {
  const { data: aiNewsData, isLoading, error } = useQuery<AiNewsResponse>({
    queryKey: ['/api/ai-news'],
    enabled: true
  });

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto p-6 space-y-8">
        <div className="text-center space-y-4">
          <Skeleton className="h-10 w-64 mx-auto" />
          <Skeleton className="h-6 w-96 mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="h-80">
              <CardHeader>
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
              </CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-20 w-full" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-20" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto p-6">
        <div className="text-center py-12">
          <div className="text-red-500 mb-4">⚠️ Error loading AI news</div>
          <p className="text-muted-foreground">Please try refreshing the page</p>
        </div>
      </div>
    );
  }

  const featuredNews = aiNewsData?.aiNews.filter(news => news.featured) || [];
  const regularNews = aiNewsData?.aiNews.filter(news => !news.featured) || [];

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <div className="p-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-3xl font-bold">AI-Generated CRM News</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Stay updated with the latest CRM industry insights, trends, and best practices - 
          automatically generated daily by AI to keep you informed.
        </p>
      </div>

      {/* Featured News */}
      {featuredNews.length > 0 && (
        <section>
          <h2 className="text-2xl font-semibold mb-6 flex items-center gap-2">
            <Badge variant="secondary" className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
              Featured
            </Badge>
            Top AI Insights
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {featuredNews.map((news) => (
              <Card key={news.id} className="overflow-hidden hover:shadow-lg transition-shadow border-l-4 border-l-blue-500">
                <CardContent className="p-6 space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <Badge variant="outline" className="text-xs">
                        {news.topic}
                      </Badge>
                      <h3 className="text-xl font-semibold leading-tight line-clamp-2" data-testid={`title-ai-news-${news.id}`}>
                        {news.title}
                      </h3>
                    </div>
                    {news.imageUrl && (
                      <div className="w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                        <img 
                          src={news.imageUrl} 
                          alt="" 
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                  </div>
                  
                  <p className="text-muted-foreground text-sm line-clamp-3" data-testid={`excerpt-ai-news-${news.id}`}>
                    {news.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(news.publishedAt), "MMM d, yyyy")}
                      <Badge variant="outline" size="sm" className="ml-2">
                        <Sparkles className="h-3 w-3 mr-1" />
                        AI Generated
                      </Badge>
                    </div>
                    <Link href={`/ai-news/${news.slug}`}>
                      <Button size="sm" variant="ghost" data-testid={`button-read-ai-news-${news.id}`}>
                        Read More
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Regular News */}
      {regularNews.length > 0 && (
        <section>
          <h2 className="text-2xl font-semibold mb-6">Latest AI News</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {regularNews.map((news) => (
              <Card key={news.id} className="hover:shadow-lg transition-shadow h-fit">
                <CardHeader className="pb-3">
                  <div className="space-y-2">
                    <Badge variant="outline" className="w-fit text-xs">
                      {news.topic}
                    </Badge>
                    <CardTitle className="text-lg leading-tight line-clamp-2" data-testid={`title-ai-news-${news.id}`}>
                      {news.title}
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {news.imageUrl && (
                    <div className="w-full h-32 rounded-md overflow-hidden">
                      <img 
                        src={news.imageUrl} 
                        alt="" 
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  
                  <p className="text-sm text-muted-foreground line-clamp-3" data-testid={`excerpt-ai-news-${news.id}`}>
                    {news.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(news.publishedAt), "MMM d")}
                    </div>
                    <Link href={`/ai-news/${news.slug}`}>
                      <Button size="sm" variant="outline" data-testid={`button-read-ai-news-${news.id}`}>
                        Read
                        <ArrowRight className="h-3 w-3 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {(!aiNewsData?.aiNews || aiNewsData.aiNews.length === 0) && (
        <div className="text-center py-12">
          <div className="p-4 rounded-full bg-muted max-w-fit mx-auto mb-4">
            <Sparkles className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium mb-2">No AI news available yet</h3>
          <p className="text-muted-foreground">
            AI-generated news articles will appear here once they are created.
          </p>
        </div>
      )}
    </div>
  );
}