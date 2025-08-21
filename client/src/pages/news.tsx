import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { InlineNewsCreator } from "@/components/inline-news-creator";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Newspaper, TrendingUp, FileText, BarChart3, Calendar, User, ExternalLink } from "lucide-react";
import type { NewsWithAuthor } from "@shared/schema";
import { format } from "date-fns";

const newsCategories = [
  { id: "all", name: "All News", icon: Newspaper },
  { id: "crm-tools", name: "CRM Tools", icon: TrendingUp },
  { id: "case-studies", name: "Case Studies", icon: FileText },
  { id: "industry-reports", name: "Industry Reports", icon: BarChart3 },
];

export default function News() {
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: newsData, isLoading } = useQuery({
    queryKey: ["/api/news", selectedCategory],
    queryFn: async () => {
      const url = selectedCategory === "all" 
        ? "/api/news" 
        : `/api/news?category=${selectedCategory}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("Failed to fetch news");
      const data = await response.json();
      return data.news as NewsWithAuthor[];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Newspaper className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Industry News</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Stay updated with the latest developments in CRM technology, product releases, and industry trends
          </p>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2 mb-8">
          {newsCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Button
                key={category.id}
                variant={selectedCategory === category.id ? "default" : "outline"}
                onClick={() => setSelectedCategory(category.id)}
                className={`flex items-center space-x-2 ${
                  selectedCategory === category.id 
                    ? "professional-button" 
                    : "professional-button-outline"
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{category.name}</span>
              </Button>
            );
          })}
        </div>

        {/* Inline News Creator */}
        <InlineNewsCreator />

        {/* Content */}
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-64 w-full" />
            ))}
          </div>
        ) : !newsData || newsData.length === 0 ? (
          <div className="text-center py-12">
            <Newspaper className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-muted-foreground mb-2">
              No news articles yet
            </h2>
            <p className="text-muted-foreground">
              Check back soon for the latest CRM industry updates
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {newsData.map((newsItem) => (
              <Card key={newsItem.id} className="professional-card hover:shadow-lg transition-shadow">
                <CardContent className="p-0">
                  {newsItem.imageUrl && (
                    <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                      <img 
                        src={newsItem.imageUrl} 
                        alt={newsItem.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      {newsItem.featured && (
                        <Badge className="status-featured">
                          Featured
                        </Badge>
                      )}
                      {newsItem.source && (
                        <Badge variant="outline">
                          {newsItem.source}
                        </Badge>
                      )}
                    </div>
                    
                    <CardTitle className="text-lg font-semibold mb-2 line-clamp-2">
                      {newsItem.title}
                    </CardTitle>
                    
                    <p className="text-muted-foreground text-sm mb-4 line-clamp-3">
                      {newsItem.excerpt || newsItem.content.substring(0, 150) + "..."}
                    </p>
                    
                    <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                      <div className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        <span>{newsItem.author?.firstName} {newsItem.author?.lastName}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        <span>{format(new Date(newsItem.publishedAt || newsItem.createdAt), "MMM d, yyyy")}</span>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="sm" className="flex-1">
                        Read More
                      </Button>
                      {newsItem.sourceUrl && (
                        <Button size="sm" variant="outline" asChild>
                          <a href={newsItem.sourceUrl} target="_blank" rel="noopener noreferrer">
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}