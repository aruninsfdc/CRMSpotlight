import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Users, HelpCircle, BarChart3, Search, ThumbsUp, Eye, Clock } from "lucide-react";

const mockDiscussions = [
  {
    id: "1",
    title: "Best practices for Salesforce data migration",
    author: "Sarah Johnson",
    category: "Technical Discussion",
    replies: 24,
    views: 1200,
    lastActivity: "2 hours ago",
    tags: ["Salesforce", "Data Migration", "Best Practices"]
  },
  {
    id: "2",
    title: "HubSpot vs Pipedrive: Which is better for small teams?",
    author: "Mike Chen",
    category: "Platform Comparison",
    replies: 18,
    views: 850,
    lastActivity: "5 hours ago",
    tags: ["HubSpot", "Pipedrive", "Small Business"]
  },
  {
    id: "3",
    title: "How to measure CRM ROI effectively?",
    author: "Emily Rodriguez",
    category: "Strategy & ROI",
    replies: 32,
    views: 1800,
    lastActivity: "1 day ago",
    tags: ["ROI", "Analytics", "KPIs"]
  }
];

const mockPolls = [
  {
    id: "1",
    question: "What's your biggest CRM challenge in 2024?",
    options: [
      { text: "User adoption", votes: 245 },
      { text: "Data quality", votes: 189 },
      { text: "Integration complexity", votes: 156 },
      { text: "Training & support", votes: 98 }
    ],
    totalVotes: 688,
    endDate: "Dec 31, 2024"
  }
];

const networkingGroups = [
  {
    id: "1",
    name: "Salesforce Administrators",
    members: 1250,
    description: "Connect with fellow Salesforce admins and share best practices",
    activity: "Very Active"
  },
  {
    id: "2",
    name: "CRM Newcomers",
    members: 890,
    description: "Support group for professionals new to CRM systems",
    activity: "Active"
  },
  {
    id: "3",
    name: "HubSpot Power Users",
    members: 567,
    description: "Advanced tips and tricks for HubSpot implementation",
    activity: "Active"
  }
];

export default function Community() {
  const [searchTerm, setSearchTerm] = useState("");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Users className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Community</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Connect, learn, and grow with fellow CRM professionals through discussions, Q&A, and networking
          </p>
        </div>

        {/* Community Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card className="text-center p-4">
            <MessageCircle className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">1,247</p>
            <p className="text-sm text-muted-foreground">Active Discussions</p>
          </Card>
          <Card className="text-center p-4">
            <Users className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">8,945</p>
            <p className="text-sm text-muted-foreground">Community Members</p>
          </Card>
          <Card className="text-center p-4">
            <HelpCircle className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">2,156</p>
            <p className="text-sm text-muted-foreground">Questions Answered</p>
          </Card>
          <Card className="text-center p-4">
            <BarChart3 className="h-8 w-8 text-primary mx-auto mb-2" />
            <p className="text-2xl font-bold text-foreground">15</p>
            <p className="text-sm text-muted-foreground">Active Polls</p>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="discussions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="discussions">Discussions</TabsTrigger>
            <TabsTrigger value="qa">Q&A</TabsTrigger>
            <TabsTrigger value="polls">Polls</TabsTrigger>
            <TabsTrigger value="groups">Groups</TabsTrigger>
          </TabsList>

          {/* Discussions Tab */}
          <TabsContent value="discussions" className="space-y-6">
            <div className="flex justify-between items-center">
              <div className="flex-1 max-w-md">
                <Input
                  placeholder="Search discussions..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button>
                <MessageCircle className="h-4 w-4 mr-2" />
                Start Discussion
              </Button>
            </div>

            <div className="space-y-4">
              {mockDiscussions.map((discussion) => (
                <Card key={discussion.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-foreground mb-2">
                          {discussion.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-3">
                          <span>by {discussion.author}</span>
                          <Badge variant="outline">{discussion.category}</Badge>
                          <span className="flex items-center space-x-1">
                            <Clock className="h-4 w-4" />
                            <span>{discussion.lastActivity}</span>
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 mb-3">
                          {discussion.tags.map((tag) => (
                            <Badge key={tag} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span className="flex items-center space-x-1">
                          <MessageCircle className="h-4 w-4" />
                          <span>{discussion.replies} replies</span>
                        </span>
                        <span className="flex items-center space-x-1">
                          <Eye className="h-4 w-4" />
                          <span>{discussion.views} views</span>
                        </span>
                      </div>
                      <Button variant="outline" size="sm">
                        Join Discussion
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Q&A Tab */}
          <TabsContent value="qa" className="space-y-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center py-12">
                  <HelpCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-muted-foreground mb-2">
                    Q&A Section
                  </h3>
                  <p className="text-muted-foreground mb-4">
                    Ask questions and get expert answers from the CRM community
                  </p>
                  <Button>
                    <HelpCircle className="h-4 w-4 mr-2" />
                    Ask a Question
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Polls Tab */}
          <TabsContent value="polls" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Active Polls</h2>
              <Button>
                <BarChart3 className="h-4 w-4 mr-2" />
                Create Poll
              </Button>
            </div>

            {mockPolls.map((poll) => (
              <Card key={poll.id}>
                <CardContent className="pt-6">
                  <h3 className="text-lg font-semibold mb-4">{poll.question}</h3>
                  <div className="space-y-3 mb-4">
                    {poll.options.map((option, index) => {
                      const percentage = (option.votes / poll.totalVotes) * 100;
                      return (
                        <div key={index} className="space-y-1">
                          <div className="flex justify-between text-sm">
                            <span>{option.text}</span>
                            <span>{option.votes} votes</span>
                          </div>
                          <div className="w-full bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="flex justify-between items-center text-sm text-muted-foreground">
                    <span>{poll.totalVotes} total votes</span>
                    <span>Ends {poll.endDate}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Groups Tab */}
          <TabsContent value="groups" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-semibold">Networking Groups</h2>
              <Button>
                <Users className="h-4 w-4 mr-2" />
                Create Group
              </Button>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {networkingGroups.map((group) => (
                <Card key={group.id}>
                  <CardContent className="pt-6">
                    <h3 className="text-lg font-semibold mb-2">{group.name}</h3>
                    <p className="text-sm text-muted-foreground mb-4">{group.description}</p>
                    <div className="flex justify-between items-center mb-4">
                      <span className="text-sm text-muted-foreground">
                        {group.members.toLocaleString()} members
                      </span>
                      <Badge variant={group.activity === "Very Active" ? "default" : "secondary"}>
                        {group.activity}
                      </Badge>
                    </div>
                    <Button className="w-full">Join Group</Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <Footer />
    </div>
  );
}