import { useState } from "react";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, MapPin, Clock, Users, Video, Search, Star } from "lucide-react";

const eventTypes = [
  "All Events",
  "Webinars",
  "Conferences", 
  "Product Launches",
  "Workshops",
  "Networking"
];

const mockEvents = [
  {
    id: "1",
    title: "Salesforce World Tour 2024",
    type: "Conference",
    date: "March 15, 2024",
    time: "9:00 AM - 6:00 PM PST",
    location: "San Francisco, CA",
    format: "In-Person",
    attendees: 2500,
    price: "Free",
    description: "Join us for the biggest Salesforce event of the year featuring keynotes, product demos, and networking opportunities.",
    tags: ["Salesforce", "AI", "Automation", "Networking"],
    featured: true
  },
  {
    id: "2",
    title: "HubSpot Product Launch: AI-Powered CRM",
    type: "Product Launch",
    date: "February 28, 2024", 
    time: "11:00 AM - 12:00 PM EST",
    location: "Virtual Event",
    format: "Virtual",
    attendees: 1200,
    price: "Free",
    description: "Discover HubSpot's latest AI-powered CRM features that will revolutionize your customer relationships.",
    tags: ["HubSpot", "AI", "Product Launch"],
    featured: false
  },
  {
    id: "3",
    title: "CRM Implementation Workshop",
    type: "Workshop",
    date: "March 8, 2024",
    time: "2:00 PM - 5:00 PM EST", 
    location: "New York, NY",
    format: "Hybrid",
    attendees: 150,
    price: "$299",
    description: "Hands-on workshop covering best practices for CRM implementation and change management.",
    tags: ["Implementation", "Best Practices", "Change Management"],
    featured: false
  },
  {
    id: "4",
    title: "Future of Customer Experience Webinar",
    type: "Webinar",
    date: "February 20, 2024",
    time: "1:00 PM - 2:00 PM PST",
    location: "Virtual Event", 
    format: "Virtual",
    attendees: 800,
    price: "Free",
    description: "Explore emerging trends in customer experience and how CRM technology is evolving to meet new demands.",
    tags: ["Customer Experience", "Trends", "Innovation"],
    featured: false
  }
];

export default function Events() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedType, setSelectedType] = useState("All Events");

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Calendar className="h-8 w-8 text-primary mr-3" />
            <h1 className="text-3xl font-bold text-foreground">CRM Events & Training</h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Stay ahead with webinars, conferences, product launches, and workshops from leading CRM providers
          </p>
        </div>

        {/* Featured Event Banner */}
        {mockEvents.find(event => event.featured) && (
          <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center space-x-2 mb-2">
                    <Star className="h-5 w-5 text-primary" />
                    <Badge className="bg-primary text-primary-foreground">Featured Event</Badge>
                  </div>
                  <h2 className="text-2xl font-bold text-foreground mb-2">
                    {mockEvents.find(event => event.featured)?.title}
                  </h2>
                  <p className="text-muted-foreground mb-4">
                    {mockEvents.find(event => event.featured)?.description}
                  </p>
                  <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                    <span className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>{mockEvents.find(event => event.featured)?.date}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{mockEvents.find(event => event.featured)?.location}</span>
                    </span>
                    <span className="flex items-center space-x-1">
                      <Users className="h-4 w-4" />
                      <span>{mockEvents.find(event => event.featured)?.attendees} attending</span>
                    </span>
                  </div>
                  <Button size="lg">
                    Register Now - {mockEvents.find(event => event.featured)?.price}
                  </Button>
                </div>
                <div className="hidden md:block">
                  <Calendar className="h-24 w-24 text-primary/30" />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2">
                <Input
                  placeholder="Search events..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Event Type" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Events Grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {mockEvents.map((event) => (
            <Card key={event.id} className="hover:shadow-md transition-shadow">
              <CardContent className="pt-6">
                <div className="flex justify-between items-start mb-4">
                  <Badge variant="outline">{event.type}</Badge>
                  <Badge variant={event.format === "Virtual" ? "default" : event.format === "Hybrid" ? "secondary" : "outline"}>
                    {event.format === "Virtual" && <Video className="h-3 w-3 mr-1" />}
                    {event.format}
                  </Badge>
                </div>

                <h3 className="text-lg font-semibold text-foreground mb-2">{event.title}</h3>
                <p className="text-sm text-muted-foreground mb-4">{event.description}</p>

                <div className="space-y-2 mb-4">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>{event.date}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>{event.time}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    <span>{event.location}</span>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{event.attendees} attending</span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1 mb-4">
                  {event.tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-semibold text-primary">{event.price}</span>
                  <Button size="sm">
                    Register Now
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Event Categories */}
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card className="text-center p-6">
            <Video className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Webinars</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Expert-led online sessions
            </p>
            <Button variant="outline" size="sm">Browse Webinars</Button>
          </Card>

          <Card className="text-center p-6">
            <Users className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Conferences</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Large-scale industry events
            </p>
            <Button variant="outline" size="sm">View Conferences</Button>
          </Card>

          <Card className="text-center p-6">
            <Star className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Product Launches</h3>
            <p className="text-sm text-muted-foreground mb-4">
              New feature announcements
            </p>
            <Button variant="outline" size="sm">Latest Launches</Button>
          </Card>

          <Card className="text-center p-6">
            <Search className="h-12 w-12 text-primary mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">Workshops</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Hands-on training sessions
            </p>
            <Button variant="outline" size="sm">Find Workshops</Button>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
}