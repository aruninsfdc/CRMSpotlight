import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Download, ExternalLink, Search, FileText, BarChart, Video, Calendar } from "lucide-react";

const resourceCategories = [
  "All Resources",
  "CRM Comparison Charts", 
  "Templates",
  "eBooks",
  "Webinars",
  "Tools & Calculators",
  "Case Studies"
];

const mockResources = [
  {
    id: "1",
    title: "Ultimate CRM Comparison Guide 2024",
    category: "CRM Comparison Charts",
    type: "PDF Guide",
    description: "Comprehensive comparison of top 15 CRM platforms including features, pricing, and use cases.",
    downloads: 1250,
    rating: 4.8,
    size: "2.5 MB",
    pages: 45,
    icon: FileText
  },
  {
    id: "2", 
    title: "Customer Onboarding Email Templates",
    category: "Templates",
    type: "Template Pack",
    description: "Ready-to-use email templates for customer onboarding workflows in any CRM system.",
    downloads: 890,
    rating: 4.6,
    size: "1.2 MB", 
    pages: 12,
    icon: FileText
  },
  {
    id: "3",
    title: "CRM ROI Calculator",
    category: "Tools & Calculators",
    type: "Interactive Tool",
    description: "Calculate the return on investment for your CRM implementation with this comprehensive tool.",
    downloads: 2100,
    rating: 4.9,
    size: "Web Tool",
    pages: null,
    icon: BarChart
  },
  {
    id: "4",
    title: "Advanced Salesforce Automation Webinar",
    category: "Webinars",
    type: "Video Recording",
    description: "Learn advanced automation techniques to streamline your sales processes in Salesforce.",
    downloads: 560,
    rating: 4.7,
    size: "120 min",
    pages: null,
    icon: Video
  }
];

export default function Resources() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Resources");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <BookOpen className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Resources Hub</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Free tools, templates, guides, and resources to accelerate your CRM success
          </p>
        </div>

        {/* Featured Resources Banner */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-foreground mb-2">
                  New: CRM Implementation Playbook
                </h2>
                <p className="text-muted-foreground mb-4">
                  Step-by-step guide to successful CRM implementation with templates and checklists
                </p>
                <Button size="lg">
                  <Download className="h-4 w-4 mr-2" />
                  Download Free
                </Button>
              </div>
              <div className="hidden md:block">
                <BookOpen className="h-24 w-24 text-primary/30" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search resources..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                  <SelectTrigger>
                    <SelectValue placeholder="Category" />
                  </SelectTrigger>
                  <SelectContent>
                    {resourceCategories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Resource Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockResources.map((resource) => {
            const Icon = resource.icon;
            return (
              <Card key={resource.id} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start space-x-3 mb-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-1">{resource.title}</h3>
                      <Badge variant="secondary" className="text-xs">
                        {resource.type}
                      </Badge>
                    </div>
                  </div>

                  <p className="text-sm text-muted-foreground mb-4">{resource.description}</p>

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <span>{resource.downloads.toLocaleString()} downloads</span>
                    <span>★ {resource.rating}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-4">
                    <span>{resource.size}</span>
                    {resource.pages && <span>{resource.pages} pages</span>}
                  </div>

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      <Download className="h-4 w-4 mr-2" />
                      Download
                    </Button>
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Preview
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Categories Section */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card className="text-center p-6">
            <BarChart className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">CRM Comparison Charts</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Side-by-side comparisons of popular CRM platforms
            </p>
            <Button variant="outline" size="sm">Browse Charts</Button>
          </Card>

          <Card className="text-center p-6">
            <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Templates & Tools</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Ready-to-use templates and calculators
            </p>
            <Button variant="outline" size="sm">View Templates</Button>
          </Card>

          <Card className="text-center p-6">
            <Video className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Webinars & Training</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Educational content from CRM experts
            </p>
            <Button variant="outline" size="sm">Watch Now</Button>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}