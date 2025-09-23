import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Dashboard from "@/pages/dashboard";
import PostDetail from "@/pages/post-detail";
import SavedPosts from "@/pages/saved-posts";
import AdminPanel from "@/pages/admin-panel";
import News from "@/pages/news";
import Blogs from "@/pages/blogs";
import Jobs from "@/pages/jobs";
import Resumes from "@/pages/resumes";
import Companies from "@/pages/companies";
import Resources from "@/pages/resources";
import Community from "@/pages/community";
import Events from "@/pages/events";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import Search from "@/pages/search";
import Profile from "@/pages/profile";
import UserProfile from "@/pages/user-profile";
import MyPosts from "@/pages/my-posts";
import WritePost from "@/pages/write-post";
import AiNews from "@/pages/ai-news";
import AiNewsDetail from "@/pages/ai-news-detail";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {/* Public routes - accessible to everyone */}
      <Route path="/" component={Home} />
      <Route path="/posts/:id" component={PostDetail} />
      <Route path="/news" component={News} />
      <Route path="/blogs" component={Blogs} />
      <Route path="/ai-news" component={AiNews} />
      <Route path="/ai-news/:slug" component={AiNewsDetail} />
      <Route path="/jobs" component={Jobs} />
      <Route path="/resumes" component={Resumes} />
      <Route path="/companies" component={Companies} />
      <Route path="/resources" component={Resources} />
      <Route path="/community" component={Community} />
      <Route path="/events" component={Events} />
      <Route path="/about" component={About} />
      <Route path="/contact" component={Contact} />
      <Route path="/search" component={Search} />
      <Route path="/users/:id" component={UserProfile} />
      
      {/* Authenticated routes only */}
      {isAuthenticated && (
        <>
          <Route path="/dashboard" component={Dashboard} />
          <Route path="/saved-posts" component={SavedPosts} />
          <Route path="/admin" component={AdminPanel} />
          <Route path="/admin-panel" component={AdminPanel} />
          <Route path="/profile" component={Profile} />
          <Route path="/my-posts" component={MyPosts} />
          <Route path="/write-post" component={WritePost} />
        </>
      )}
      
      {/* Landing page for non-authenticated users trying to access authenticated routes */}
      {!isAuthenticated && !isLoading && (
        <>
          <Route path="/dashboard" component={Landing} />
          <Route path="/saved-posts" component={Landing} />
          <Route path="/admin" component={Landing} />
          <Route path="/admin-panel" component={Landing} />
          <Route path="/profile" component={Landing} />
          <Route path="/my-posts" component={Landing} />
          <Route path="/write-post" component={Landing} />
        </>
      )}
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
