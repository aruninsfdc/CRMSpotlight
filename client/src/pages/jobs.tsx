import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, MapPin, Clock, DollarSign, Search, Filter, Bookmark } from "lucide-react";

const jobCategories = [
  "All Jobs",
  "CRM Administrator",
  "Sales Operations",
  "Customer Success",
  "CRM Developer",
  "Data Analyst",
  "Marketing Automation"
];

const locations = [
  "All Locations",
  "Remote",
  "New York, NY",
  "San Francisco, CA",
  "Chicago, IL",
  "Austin, TX",
  "Boston, MA",
  "Seattle, WA"
];

const mockJobs = [
  {
    id: "1",
    title: "Senior CRM Administrator",
    company: "TechCorp Solutions",
    location: "San Francisco, CA",
    type: "Full-time",
    salary: "$80,000 - $120,000",
    posted: "2 days ago",
    description: "Looking for an experienced CRM administrator to manage our Salesforce implementation and drive adoption across sales teams.",
    skills: ["Salesforce", "Process Builder", "Workflows", "Reports & Dashboards"]
  },
  {
    id: "2",
    title: "CRM Developer",
    company: "Growth Dynamics",
    location: "Remote",
    type: "Contract",
    salary: "$90,000 - $130,000",
    posted: "1 week ago",
    description: "Seeking a skilled CRM developer to customize and integrate HubSpot with our existing systems.",
    skills: ["HubSpot", "JavaScript", "REST APIs", "Custom Objects"]
  },
  {
    id: "3",
    title: "Customer Success Operations Manager",
    company: "StartupFlow",
    location: "Austin, TX",
    type: "Full-time",
    salary: "$70,000 - $95,000",
    posted: "3 days ago",
    description: "Lead customer success operations and optimize our CRM workflows to improve customer retention.",
    skills: ["Customer Success", "Data Analysis", "Process Optimization", "CRM Strategy"]
  }
];

export default function Jobs() {
  const [activeTab, setActiveTab] = useState("browse");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All Jobs");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");

  const tabs = [
    { id: "browse", label: "Browse Jobs", icon: Search },
    { id: "post", label: "Post a Job", icon: Briefcase },
    { id: "saved", label: "Saved Jobs", icon: Bookmark }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Briefcase className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Career Hub</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Discover CRM job opportunities and connect with leading companies in the industry
          </p>
        </div>

        {/* Tabs */}
        <div className="flex space-x-1 mb-8 bg-muted p-1 rounded-lg w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center space-x-2"
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Button>
            );
          })}
        </div>

        {/* Browse Jobs Tab */}
        {activeTab === "browse" && (
          <>
            {/* Filters */}
            <Card className="mb-6">
              <CardContent className="pt-6">
                <div className="grid gap-4 md:grid-cols-4">
                  <div>
                    <Input
                      placeholder="Search jobs..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                      <SelectTrigger>
                        <SelectValue placeholder="Job Category" />
                      </SelectTrigger>
                      <SelectContent>
                        {jobCategories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                      <SelectTrigger>
                        <SelectValue placeholder="Location" />
                      </SelectTrigger>
                      <SelectContent>
                        {locations.map((location) => (
                          <SelectItem key={location} value={location}>
                            {location}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <Button className="w-full">
                    <Filter className="h-4 w-4 mr-2" />
                    Filter Jobs
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Job Listings */}
            <div className="space-y-4">
              {mockJobs.map((job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-semibold text-foreground mb-2">{job.title}</h3>
                        <p className="text-lg text-muted-foreground mb-2">{job.company}</p>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4" />
                            <span>{job.location}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{job.type}</span>
                          </div>
                          <div className="flex items-center space-x-1">
                            <DollarSign className="h-4 w-4" />
                            <span>{job.salary}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground mb-2">{job.posted}</p>
                        <Button size="sm">
                          <Bookmark className="h-4 w-4 mr-2" />
                          Save Job
                        </Button>
                      </div>
                    </div>
                    
                    <p className="text-muted-foreground mb-4">{job.description}</p>
                    
                    <div className="flex flex-wrap gap-2 mb-4">
                      {job.skills.map((skill) => (
                        <Badge key={skill} variant="secondary">{skill}</Badge>
                      ))}
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button>Apply Now</Button>
                      <Button variant="outline">View Details</Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </>
        )}

        {/* Post a Job Tab */}
        {activeTab === "post" && (
          <Card>
            <CardHeader>
              <CardTitle>Post a New Job Opening</CardTitle>
            </CardHeader>
            <CardContent>
              <form className="space-y-6">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Job Title *</label>
                    <Input placeholder="e.g. Senior CRM Administrator" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Company Name *</label>
                    <Input placeholder="Your company name" />
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Location *</label>
                    <Input placeholder="City, State or Remote" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Job Type *</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full-time">Full-time</SelectItem>
                        <SelectItem value="part-time">Part-time</SelectItem>
                        <SelectItem value="contract">Contract</SelectItem>
                        <SelectItem value="freelance">Freelance</SelectItem>
                        <SelectItem value="internship">Internship</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Experience Level</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                        <SelectItem value="mid">Mid Level (3-5 years)</SelectItem>
                        <SelectItem value="senior">Senior Level (6-10 years)</SelectItem>
                        <SelectItem value="expert">Expert Level (10+ years)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Salary Range</label>
                    <Input placeholder="e.g. $80,000 - $120,000" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Application Deadline</label>
                    <Input type="date" />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Job Description *</label>
                  <Textarea 
                    placeholder="Describe the role, responsibilities, and what you're looking for in a candidate..."
                    className="min-h-[120px]"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Required Skills</label>
                  <Input placeholder="e.g. Salesforce, HubSpot, Data Analysis (comma-separated)" />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Requirements</label>
                  <Textarea 
                    placeholder="List education, experience, and other requirements..."
                    className="min-h-[100px]"
                  />
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Contact Email *</label>
                    <Input type="email" placeholder="recruiter@company.com" />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">Application URL</label>
                    <Input placeholder="https://company.com/apply" />
                  </div>
                </div>

                <div className="bg-muted/50 p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Posting Options</h4>
                  <div className="space-y-2 text-sm text-muted-foreground">
                    <p>• Basic posting: Free for 30 days</p>
                    <p>• Featured posting: $99 - highlighted for 30 days</p>
                    <p>• Premium posting: $199 - top placement + social promotion</p>
                  </div>
                </div>

                <div className="flex space-x-4">
                  <Button type="button" className="flex-1">
                    <Briefcase className="h-4 w-4 mr-2" />
                    Post Job (Free)
                  </Button>
                  <Button variant="outline" type="button">
                    Preview
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Saved Jobs Tab */}
        {activeTab === "saved" && (
          <Card>
            <CardHeader>
              <CardTitle>Your Saved Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-12">
                <Bookmark className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                  No saved jobs yet
                </h3>
                <p className="text-muted-foreground">
                  Save interesting job listings to review them later
                </p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
      <Footer />
    </div>
  );
}