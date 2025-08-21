import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building2, MapPin, Users, Briefcase, Search, ExternalLink, Star } from "lucide-react";

const companySizes = [
  "All Sizes",
  "Startup (1-50)",
  "Small (51-200)",
  "Medium (201-1000)",
  "Large (1000+)"
];

const industries = [
  "All Industries",
  "Technology",
  "Healthcare",
  "Financial Services",
  "E-commerce",
  "Manufacturing",
  "Education",
  "Real Estate"
];

const mockCompanies = [
  {
    id: "1",
    name: "SalesTech Innovations",
    industry: "Technology",
    size: "Medium (201-1000)",
    location: "San Francisco, CA",
    description: "Leading provider of AI-powered sales automation tools and CRM solutions for enterprise clients.",
    openPositions: 12,
    rating: 4.8,
    technologies: ["Salesforce", "HubSpot", "Custom CRM", "AI/ML"],
    founded: "2018",
    website: "salestech-innovations.com"
  },
  {
    id: "2",
    name: "CRM Dynamics Corp",
    industry: "Financial Services", 
    size: "Large (1000+)",
    location: "New York, NY",
    description: "Global financial services company specializing in customer relationship management for banking and investment sectors.",
    openPositions: 8,
    rating: 4.6,
    technologies: ["Microsoft Dynamics", "Salesforce", "Custom Solutions"],
    founded: "2005",
    website: "crmdynamics.com"
  },
  {
    id: "3",
    name: "CustomerFlow Solutions",
    industry: "E-commerce",
    size: "Small (51-200)",
    location: "Austin, TX",
    description: "Innovative e-commerce platform focused on customer journey optimization and retention strategies.",
    openPositions: 5,
    rating: 4.9,
    technologies: ["HubSpot", "Shopify Plus", "Custom Integrations"],
    founded: "2020",
    website: "customerflow.com"
  }
];

export default function Companies() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSize, setSelectedSize] = useState("All Sizes");
  const [selectedIndustry, setSelectedIndustry] = useState("All Industries");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Building2 className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Company Directory</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Explore CRM-focused companies, their profiles, open positions, and industry insights
          </p>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <Input
                  placeholder="Search companies..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                  <SelectTrigger>
                    <SelectValue placeholder="Industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((industry) => (
                      <SelectItem key={industry} value={industry}>
                        {industry}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select value={selectedSize} onValueChange={setSelectedSize}>
                  <SelectTrigger>
                    <SelectValue placeholder="Company Size" />
                  </SelectTrigger>
                  <SelectContent>
                    {companySizes.map((size) => (
                      <SelectItem key={size} value={size}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Search Companies
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Company Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockCompanies.map((company) => (
            <Card key={company.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Building2 className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{company.name}</h3>
                      <p className="text-sm text-muted-foreground">{company.industry}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 text-yellow-500 fill-current" />
                    <span className="text-sm font-medium">{company.rating}</span>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{company.location}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{company.size}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Briefcase className="h-4 w-4" />
                    <span>{company.openPositions} open positions</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-4">{company.description}</p>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground mb-1">Technologies:</p>
                    <div className="flex flex-wrap gap-1">
                      {company.technologies.map((tech) => (
                        <Badge key={tech} variant="secondary" className="text-xs">
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span>Founded {company.founded}</span>
                    <span>{company.website}</span>
                  </div>

                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      View Profile
                    </Button>
                    <Button size="sm" variant="outline">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Website
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Featured Companies Section */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Featured CRM Companies</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8">
              <Building2 className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                Showcase Your Company
              </h3>
              <p className="text-muted-foreground mb-4">
                Get featured in our directory and connect with top CRM talent
              </p>
              <Button size="lg">
                List Your Company
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}