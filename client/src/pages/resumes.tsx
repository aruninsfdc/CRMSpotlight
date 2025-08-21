import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, User, MapPin, Clock, Search, Upload, Eye } from "lucide-react";

const skillCategories = [
  "All Skills",
  "Salesforce",
  "HubSpot", 
  "Microsoft Dynamics",
  "Pipedrive",
  "Zoho CRM",
  "Data Analysis",
  "Process Automation"
];

const experienceLevels = [
  "All Levels",
  "Entry Level (0-2 years)",
  "Mid Level (3-5 years)", 
  "Senior Level (6-10 years)",
  "Expert Level (10+ years)"
];

const mockProfiles = [
  {
    id: "1",
    name: "Sarah Johnson",
    title: "Senior Salesforce Administrator",
    location: "San Francisco, CA",
    experience: "7 years",
    summary: "Experienced Salesforce administrator with expertise in complex implementations and user training.",
    skills: ["Salesforce", "Process Builder", "Lightning", "Data Migration", "User Training"],
    availability: "Open to opportunities",
    lastActive: "2 days ago"
  },
  {
    id: "2", 
    name: "Michael Chen",
    title: "CRM Developer & Integration Specialist",
    location: "Remote",
    experience: "5 years",
    summary: "Full-stack developer specializing in CRM customizations and third-party integrations.",
    skills: ["HubSpot", "JavaScript", "REST APIs", "Webhooks", "Custom Development"],
    availability: "Available for contract work",
    lastActive: "1 week ago"
  },
  {
    id: "3",
    name: "Emily Rodriguez",
    title: "Customer Success Operations Manager",
    location: "Austin, TX", 
    experience: "6 years",
    summary: "Results-driven professional focused on optimizing customer success processes and CRM workflows.",
    skills: ["Customer Success", "Data Analysis", "Process Optimization", "Team Management"],
    availability: "Currently employed, open to discussions",
    lastActive: "4 days ago"
  }
];

export default function Resumes() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSkill, setSelectedSkill] = useState("All Skills");
  const [selectedExperience, setSelectedExperience] = useState("All Levels");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-primary mr-3" />
              <h1 className="text-3xl font-bold text-foreground">CRM Professional Profiles</h1>
            </div>
            <Button className="flex items-center space-x-2">
              <Upload className="h-4 w-4" />
              <span>Upload Your Resume</span>
            </Button>
          </div>
          <p className="text-lg text-muted-foreground">
            Discover talented CRM professionals and showcase your expertise to potential employers
          </p>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-4">
              <div>
                <Input
                  placeholder="Search professionals..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <Select value={selectedSkill} onValueChange={setSelectedSkill}>
                  <SelectTrigger>
                    <SelectValue placeholder="Skills" />
                  </SelectTrigger>
                  <SelectContent>
                    {skillCategories.map((skill) => (
                      <SelectItem key={skill} value={skill}>
                        {skill}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select value={selectedExperience} onValueChange={setSelectedExperience}>
                  <SelectTrigger>
                    <SelectValue placeholder="Experience Level" />
                  </SelectTrigger>
                  <SelectContent>
                    {experienceLevels.map((level) => (
                      <SelectItem key={level} value={level}>
                        {level}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button className="w-full">
                <Search className="h-4 w-4 mr-2" />
                Search Profiles
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Profile Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockProfiles.map((profile) => (
            <Card key={profile.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <User className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">{profile.name}</h3>
                    <p className="text-sm text-muted-foreground">{profile.title}</p>
                  </div>
                </div>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{profile.location}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{profile.experience} experience</span>
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-4">{profile.summary}</p>

                <div className="flex flex-wrap gap-1 mb-4">
                  {profile.skills.slice(0, 3).map((skill) => (
                    <Badge key={skill} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                  {profile.skills.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{profile.skills.length - 3} more
                    </Badge>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs text-muted-foreground">
                    {profile.availability} • Active {profile.lastActive}
                  </p>
                  <div className="flex space-x-2">
                    <Button size="sm" className="flex-1">
                      <Eye className="h-4 w-4 mr-2" />
                      View Profile
                    </Button>
                    <Button size="sm" variant="outline">
                      Contact
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Upload Resume CTA */}
        <Card className="mt-8 bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="text-center">
              <Upload className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-foreground mb-2">
                Showcase Your CRM Expertise
              </h3>
              <p className="text-muted-foreground mb-4">
                Create your professional profile and get discovered by top CRM companies
              </p>
              <Button size="lg">
                Create Your Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}