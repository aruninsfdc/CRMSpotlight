import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Search, MapPin, Clock, DollarSign, Building, Users, 
  Bookmark, BookmarkCheck, Eye, Filter, Plus
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import type { JobWithRecruiter } from "@shared/schema";

interface JobsResponse {
  jobs: JobWithRecruiter[];
  total: number;
}

export default function Jobs() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("browse");
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("");
  const [jobType, setJobType] = useState("");
  const [experience, setExperience] = useState("");
  const [crmTools, setCrmTools] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [savedJobIds, setSavedJobIds] = useState<Set<string>>(new Set());

  // Fetch jobs with filters
  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: ['/api/jobs', { 
      page: currentPage, 
      query: searchQuery, 
      location, 
      jobType, 
      experience, 
      crmTools 
    }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '20',
        ...(searchQuery && { query: searchQuery }),
        ...(location && { location }),
        ...(jobType && { jobType }),
        ...(experience && { experience }),
        ...(crmTools && { crmTools }),
      });
      
      const response = await fetch(`/api/jobs?${params}`, {
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Failed to fetch jobs');
      return response.json() as Promise<JobsResponse>;
    },
  });

  // Fetch saved jobs for authenticated users
  const { data: savedJobsData, isLoading: savedJobsLoading } = useQuery({
    queryKey: ['/api/saved-jobs'],
    queryFn: async () => {
      if (!user) return { jobs: [], total: 0 };
      
      const response = await fetch('/api/saved-jobs', {
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Failed to fetch saved jobs');
      return response.json() as Promise<JobsResponse>;
    },
    enabled: !!user && activeTab === 'saved',
  });

  // Fetch user's job applications
  const { data: applicationsData, isLoading: applicationsLoading } = useQuery({
    queryKey: ['/api/my-applications'],
    queryFn: async () => {
      if (!user) return { applications: [], total: 0 };
      
      const response = await fetch('/api/my-applications', {
        credentials: 'include',
      });
      
      if (!response.ok) throw new Error('Failed to fetch applications');
      return response.json();
    },
    enabled: !!user && activeTab === 'applications',
  });

  // Handle saving/unsaving jobs
  const handleSaveJob = async (jobId: string, isSaved: boolean) => {
    if (!user) return;
    
    try {
      if (isSaved) {
        await apiRequest(`/api/jobs/${jobId}/save`, {
          method: 'DELETE',
        });
        setSavedJobIds(prev => {
          const newSet = new Set(prev);
          newSet.delete(jobId);
          return newSet;
        });
      } else {
        await apiRequest(`/api/jobs/${jobId}/save`, {
          method: 'POST',
        });
        setSavedJobIds(prev => new Set(prev).add(jobId));
      }
    } catch (error) {
      console.error('Error saving job:', error);
    }
  };

  const formatSalary = (min?: number, max?: number, currency = 'USD') => {
    if (!min && !max) return 'Salary not specified';
    if (min && max) return `${currency} ${min.toLocaleString()} - ${max.toLocaleString()}`;
    if (min) return `${currency} ${min.toLocaleString()}+`;
    return `Up to ${currency} ${max?.toLocaleString()}`;
  };

  const JobCard = ({ job }: { job: JobWithRecruiter }) => {
    const isSaved = savedJobIds.has(job.id);
    
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-lg font-semibold text-primary hover:underline cursor-pointer">
                {job.title}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                <Building className="h-4 w-4" />
                <span>{job.company}</span>
                <Separator orientation="vertical" className="h-4" />
                <MapPin className="h-4 w-4" />
                <span>{job.location}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={job.featured ? "default" : "secondary"}>
                {job.jobType}
              </Badge>
              {user && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleSaveJob(job.id, isSaved)}
                  data-testid={`save-job-${job.id}`}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4 text-primary" />
                  ) : (
                    <Bookmark className="h-4 w-4" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0">
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {job.description.substring(0, 150)}...
          </p>
          
          <div className="flex flex-wrap gap-2 mb-3">
            {job.crmTools?.slice(0, 3).map((tool) => (
              <Badge key={tool} variant="outline" className="text-xs">
                {tool}
              </Badge>
            ))}
            {job.crmTools && job.crmTools.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{job.crmTools.length - 3} more
              </Badge>
            )}
          </div>
          
          <div className="flex justify-between items-center text-sm">
            <div className="flex items-center gap-4 text-muted-foreground">
              <div className="flex items-center gap-1">
                <DollarSign className="h-4 w-4" />
                <span>{formatSalary(job.salaryMin, job.salaryMax, job.currency)}</span>
              </div>
              {job.experience && (
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span className="capitalize">{job.experience}</span>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" data-testid={`view-job-${job.id}`}>
                <Eye className="h-4 w-4 mr-1" />
                View Details
              </Button>
              {user && (
                <Button size="sm" data-testid={`apply-job-${job.id}`}>
                  Apply Now
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">CRM Career Hub</h1>
        <p className="text-muted-foreground">
          Discover exciting career opportunities in the CRM industry
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="browse" data-testid="tab-browse-jobs">
            Browse Jobs
          </TabsTrigger>
          {user?.userRole === 'recruiter' && (
            <TabsTrigger value="post" data-testid="tab-post-job">
              Post a Job
            </TabsTrigger>
          )}
          {user && (
            <TabsTrigger value="saved" data-testid="tab-saved-jobs">
              Saved Jobs
            </TabsTrigger>
          )}
          {user && (
            <TabsTrigger value="applications" data-testid="tab-my-applications">
              My Applications
            </TabsTrigger>
          )}
        </TabsList>

        <TabsContent value="browse" className="space-y-6">
          {/* Search and Filters */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="h-5 w-5" />
                Search & Filter Jobs
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search jobs, companies, skills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="search-jobs-input"
                  />
                </div>
                
                <Input
                  placeholder="Location"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  data-testid="filter-location"
                />
                
                <Select value={jobType} onValueChange={setJobType}>
                  <SelectTrigger data-testid="filter-job-type">
                    <SelectValue placeholder="Job Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Types</SelectItem>
                    <SelectItem value="full-time">Full-time</SelectItem>
                    <SelectItem value="part-time">Part-time</SelectItem>
                    <SelectItem value="contract">Contract</SelectItem>
                    <SelectItem value="remote">Remote</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Select value={experience} onValueChange={setExperience}>
                  <SelectTrigger data-testid="filter-experience">
                    <SelectValue placeholder="Experience Level" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">All Levels</SelectItem>
                    <SelectItem value="entry">Entry Level</SelectItem>
                    <SelectItem value="mid">Mid Level</SelectItem>
                    <SelectItem value="senior">Senior Level</SelectItem>
                    <SelectItem value="executive">Executive</SelectItem>
                  </SelectContent>
                </Select>
                
                <Input
                  placeholder="CRM Tools (e.g., Salesforce, HubSpot)"
                  value={crmTools}
                  onChange={(e) => setCrmTools(e.target.value)}
                  data-testid="filter-crm-tools"
                />
              </div>
            </CardContent>
          </Card>

          {/* Jobs List */}
          <div className="space-y-4">
            {jobsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">Loading jobs...</p>
              </div>
            ) : jobsData?.jobs.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <p className="text-muted-foreground">No jobs found matching your criteria.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4" data-testid="jobs-list">
                {jobsData?.jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="saved" className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">Saved Jobs</h2>
            {savedJobsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">Loading saved jobs...</p>
              </div>
            ) : savedJobsData?.jobs.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">You haven't saved any jobs yet.</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Browse jobs and click the bookmark icon to save them here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4" data-testid="saved-jobs-list">
                {savedJobsData?.jobs.map((job) => (
                  <JobCard key={job.id} job={job} />
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="applications" className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold">My Applications</h2>
            {applicationsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
                <p className="text-muted-foreground mt-2">Loading applications...</p>
              </div>
            ) : applicationsData?.applications.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">You haven't applied to any jobs yet.</p>
                  <p className="text-sm text-muted-foreground mt-1">
                    Browse jobs and apply to positions that interest you.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4" data-testid="applications-list">
                {applicationsData?.applications.map((application: any) => (
                  <Card key={application.id}>
                    <CardContent className="pt-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-semibold">{application.job.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {application.job.company} • Applied {new Date(application.appliedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge variant={
                          application.status === 'applied' ? 'secondary' :
                          application.status === 'shortlisted' ? 'default' :
                          application.status === 'interviewed' ? 'outline' :
                          application.status === 'hired' ? 'default' : 'destructive'
                        }>
                          {application.status}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="post" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5" />
                Post a New Job
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Share your job opening with our community of CRM professionals.
              </p>
              <Button data-testid="create-job-posting">
                Create Job Posting
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}