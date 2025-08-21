import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Target, Users, Award, TrendingUp, Mail, Twitter, Linkedin } from "lucide-react";

const teamMembers = [
  {
    name: "Sarah Johnson",
    role: "Editor-in-Chief",
    bio: "Former Salesforce executive with 10+ years in CRM strategy and implementation.",
    expertise: ["CRM Strategy", "Team Leadership", "Editorial Direction"]
  },
  {
    name: "Michael Chen", 
    role: "Technical Editor",
    bio: "CRM developer and integration specialist focusing on technical content and reviews.",
    expertise: ["Technical Writing", "CRM Development", "Platform Reviews"]
  },
  {
    name: "Emily Rodriguez",
    role: "Community Manager",
    bio: "Customer success expert passionate about building engaged CRM professional communities.",
    expertise: ["Community Building", "Customer Success", "Event Management"]
  }
];

const stats = [
  { icon: Users, label: "Monthly Readers", value: "50,000+" },
  { icon: TrendingUp, label: "Growth Rate", value: "25% MoM" },
  { icon: Award, label: "Industry Awards", value: "3" },
  { icon: Target, label: "Companies Featured", value: "200+" }
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-foreground mb-4">About CRM Spotlight</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Your trusted source for CRM industry insights, career opportunities, and professional development resources.
          </p>
        </div>

        {/* Mission Section */}
        <Card className="mb-12">
          <CardContent className="pt-8">
            <div className="text-center max-w-4xl mx-auto">
              <h2 className="text-3xl font-bold text-foreground mb-6">Our Mission</h2>
              <p className="text-lg text-muted-foreground mb-6">
                To empower CRM professionals with the knowledge, connections, and opportunities they need to succeed in an 
                ever-evolving industry. We believe that great customer relationships start with great CRM professionals.
              </p>
              <div className="grid gap-6 md:grid-cols-3 mt-8">
                <div className="text-center">
                  <Target className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Educate</h3>
                  <p className="text-sm text-muted-foreground">
                    Provide in-depth analysis and insights into CRM trends, tools, and best practices
                  </p>
                </div>
                <div className="text-center">
                  <Users className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Connect</h3>
                  <p className="text-sm text-muted-foreground">
                    Foster a vibrant community where professionals can network and share experiences
                  </p>
                </div>
                <div className="text-center">
                  <TrendingUp className="h-12 w-12 text-primary mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Advance</h3>
                  <p className="text-sm text-muted-foreground">
                    Support career growth through job opportunities and professional development resources
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Section */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-12">
          {stats.map((stat) => {
            const Icon = stat.icon;
            return (
              <Card key={stat.label} className="text-center p-6">
                <Icon className="h-8 w-8 text-primary mx-auto mb-3" />
                <p className="text-2xl font-bold text-foreground mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </Card>
            );
          })}
        </div>

        {/* Editorial Policy */}
        <Card className="mb-12">
          <CardHeader>
            <CardTitle>Editorial Policy</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose max-w-none">
              <h3 className="text-lg font-semibold mb-3">Independence & Integrity</h3>
              <p className="text-muted-foreground mb-4">
                CRM Spotlight maintains editorial independence in all content creation. Our reviews, recommendations, 
                and insights are based solely on merit and value to our readers. We clearly disclose any sponsored 
                content or partnerships.
              </p>
              
              <h3 className="text-lg font-semibold mb-3">Accuracy & Verification</h3>
              <p className="text-muted-foreground mb-4">
                All content undergoes thorough fact-checking and review by our editorial team. We strive for accuracy 
                and promptly correct any errors. Sources are verified and cited appropriately.
              </p>
              
              <h3 className="text-lg font-semibold mb-3">Community Standards</h3>
              <p className="text-muted-foreground">
                We foster respectful dialogue and professional discourse. Content that violates our community guidelines 
                or promotes discrimination will be removed. We encourage constructive feedback and diverse perspectives.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Team Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold text-foreground text-center mb-8">Meet Our Team</h2>
          <div className="grid gap-6 md:grid-cols-3">
            {teamMembers.map((member) => (
              <Card key={member.name}>
                <CardContent className="pt-6">
                  <div className="text-center mb-4">
                    <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Users className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground">{member.name}</h3>
                    <p className="text-sm text-primary font-medium">{member.role}</p>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">{member.bio}</p>
                  <div className="flex flex-wrap gap-1">
                    {member.expertise.map((skill) => (
                      <Badge key={skill} variant="secondary" className="text-xs">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Contact Section */}
        <Card>
          <CardHeader>
            <CardTitle>Get in Touch</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center">
              <p className="text-muted-foreground mb-6">
                Have questions, suggestions, or want to contribute? We'd love to hear from you.
              </p>
              <div className="flex justify-center space-x-4">
                <Button>
                  <Mail className="h-4 w-4 mr-2" />
                  Contact Us
                </Button>
                <Button variant="outline">
                  <Twitter className="h-4 w-4 mr-2" />
                  Follow on Twitter
                </Button>
                <Button variant="outline">
                  <Linkedin className="h-4 w-4 mr-2" />
                  LinkedIn
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </div>
  );
}