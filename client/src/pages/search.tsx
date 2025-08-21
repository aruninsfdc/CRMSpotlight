import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { PostCard } from "@/components/post-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { CalendarIcon, Search as SearchIcon, Filter, X, SlidersHorizontal } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import type { PostWithAuthorAndCategory } from "@shared/schema";

interface SearchFilters {
  query: string;
  category: string;
  author: string;
  status: string;
  dateFrom: Date | undefined;
  dateTo: Date | undefined;
  minRating: number;
  tags: string[];
  sortBy: string;
  sortOrder: string;
}

export default function Search() {
  const [location, setLocation] = useLocation();
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<SearchFilters>({
    query: "",
    category: "all",
    author: "",
    status: "all",
    dateFrom: undefined,
    dateTo: undefined,
    minRating: 0,
    tags: [],
    sortBy: "createdAt",
    sortOrder: "desc"
  });

  // Parse URL search params on mount
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get('q') || '';
    if (query) {
      setFilters(prev => ({ ...prev, query }));
    }
  }, []);

  // Fetch categories for filter dropdown
  const { data: categories } = useQuery({
    queryKey: ['/api/categories'],
    queryFn: async () => {
      const response = await fetch('/api/categories');
      if (!response.ok) throw new Error('Failed to fetch categories');
      return response.json();
    },
  });

  // Fetch posts with search and filters
  const { data: searchResults, isLoading } = useQuery({
    queryKey: ['/api/search', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      
      if (filters.query) params.append('q', filters.query);
      if (filters.category !== 'all') params.append('category', filters.category);
      if (filters.author) params.append('author', filters.author);
      if (filters.status !== 'all') params.append('status', filters.status);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom.toISOString());
      if (filters.dateTo) params.append('dateTo', filters.dateTo.toISOString());
      if (filters.minRating > 0) params.append('minRating', filters.minRating.toString());
      if (filters.tags.length > 0) params.append('tags', filters.tags.join(','));
      params.append('sortBy', filters.sortBy);
      params.append('sortOrder', filters.sortOrder);
      params.append('limit', '50');

      const response = await fetch(`/api/search?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to search posts');
      return response.json();
    },
    enabled: true
  });

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      query: "",
      category: "all",
      author: "",
      status: "all",
      dateFrom: undefined,
      dateTo: undefined,
      minRating: 0,
      tags: [],
      sortBy: "createdAt",
      sortOrder: "desc"
    });
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    // Update URL with search query
    const url = filters.query ? `/search?q=${encodeURIComponent(filters.query)}` : '/search';
    setLocation(url);
  };

  const posts = searchResults?.posts || [];
  const totalResults = searchResults?.total || 0;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Advanced Search</h1>
          <form onSubmit={handleSearch} className="flex gap-4 mb-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                type="text"
                placeholder="Search articles, authors, content..."
                value={filters.query}
                onChange={(e) => handleFilterChange('query', e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit">
              <SearchIcon className="h-4 w-4 mr-2" />
              Search
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowFilters(!showFilters)}
            >
              <SlidersHorizontal className="h-4 w-4 mr-2" />
              Filters
            </Button>
          </form>

          {/* Results count */}
          {filters.query && (
            <p className="text-muted-foreground">
              {isLoading ? "Searching..." : `${totalResults} results for "${filters.query}"`}
            </p>
          )}
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          {showFilters && (
            <div className="lg:col-span-1">
              <Card>
                <CardHeader className="pb-4">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Filters</CardTitle>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-xs"
                    >
                      Clear All
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Category Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Select
                      value={filters.category}
                      onValueChange={(value) => handleFilterChange('category', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="All Categories" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories?.map((category: any) => (
                          <SelectItem key={category.id} value={category.id}>
                            {category.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Author Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Author</label>
                    <Input
                      type="text"
                      placeholder="Author name..."
                      value={filters.author}
                      onChange={(e) => handleFilterChange('author', e.target.value)}
                    />
                  </div>

                  {/* Date Range Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Date Range</label>
                    <div className="space-y-2">
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filters.dateFrom ? format(filters.dateFrom, "PPP") : "From date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={filters.dateFrom}
                            onSelect={(date) => handleFilterChange('dateFrom', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                      
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start text-left">
                            <CalendarIcon className="mr-2 h-4 w-4" />
                            {filters.dateTo ? format(filters.dateTo, "PPP") : "To date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={filters.dateTo}
                            onSelect={(date) => handleFilterChange('dateTo', date)}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                  </div>

                  {/* Rating Filter */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Minimum Rating: {filters.minRating === 0 ? 'Any' : `${filters.minRating}+`}
                    </label>
                    <Slider
                      value={[filters.minRating]}
                      onValueChange={(value) => handleFilterChange('minRating', value[0])}
                      max={5}
                      min={0}
                      step={0.5}
                      className="w-full"
                    />
                  </div>

                  {/* Sort Options */}
                  <div>
                    <label className="text-sm font-medium mb-2 block">Sort By</label>
                    <Select
                      value={filters.sortBy}
                      onValueChange={(value) => handleFilterChange('sortBy', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="createdAt">Date Created</SelectItem>
                        <SelectItem value="updatedAt">Last Updated</SelectItem>
                        <SelectItem value="viewCount">View Count</SelectItem>
                        <SelectItem value="averageRating">Rating</SelectItem>
                        <SelectItem value="title">Title (A-Z)</SelectItem>
                      </SelectContent>
                    </Select>
                    
                    <Select
                      value={filters.sortOrder}
                      onValueChange={(value) => handleFilterChange('sortOrder', value)}
                    >
                      <SelectTrigger className="mt-2">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="desc">Newest First</SelectItem>
                        <SelectItem value="asc">Oldest First</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Search Results */}
          <div className={showFilters ? "lg:col-span-3" : "lg:col-span-4"}>
            {/* Active Filters */}
            {(filters.category !== 'all' || filters.author || filters.dateFrom || filters.dateTo || filters.minRating > 0) && (
              <div className="mb-6">
                <h3 className="text-sm font-medium mb-2">Active Filters:</h3>
                <div className="flex flex-wrap gap-2">
                  {filters.category !== 'all' && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      Category: {categories?.find((c: any) => c.id === filters.category)?.name}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChange('category', 'all')}
                      />
                    </Badge>
                  )}
                  {filters.author && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      Author: {filters.author}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChange('author', '')}
                      />
                    </Badge>
                  )}
                  {filters.dateFrom && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      From: {format(filters.dateFrom, "MMM dd, yyyy")}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChange('dateFrom', undefined)}
                      />
                    </Badge>
                  )}
                  {filters.dateTo && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      To: {format(filters.dateTo, "MMM dd, yyyy")}
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChange('dateTo', undefined)}
                      />
                    </Badge>
                  )}
                  {filters.minRating > 0 && (
                    <Badge variant="secondary" className="flex items-center gap-1">
                      Rating: {filters.minRating}+
                      <X
                        className="h-3 w-3 cursor-pointer"
                        onClick={() => handleFilterChange('minRating', 0)}
                      />
                    </Badge>
                  )}
                </div>
              </div>
            )}

            {/* Results */}
            {isLoading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 9 }).map((_, i) => (
                  <Skeleton key={i} className="h-64 w-full" />
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-12">
                <SearchIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                  No results found
                </h3>
                <p className="text-muted-foreground">
                  Try adjusting your search terms or filters
                </p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post: PostWithAuthorAndCategory) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}