import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Logo } from "@/components/logo";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Zap, Users, Star, ArrowRight } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="gradient-hero text-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center mb-6">
            <Logo size={64} className="mr-4" />
            <h1 className="text-5xl font-bold">CRM Spotlight</h1>
          </div>
          <h2 className="text-3xl font-bold mb-6">Automation Hub for Creative Professionals</h2>
          <p className="text-xl mb-8 opacity-90 max-w-3xl mx-auto">
            Instantly respond to customer inquiries and collaborate with your team using proven automation strategies
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="bg-white text-primary px-8 py-3 text-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Get Started Today
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold text-foreground mb-4">
              Why Creative Professionals Choose CRM Spotlight
            </h3>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Join thousands of agencies and freelancers who have transformed their customer communication
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="text-center p-8">
              <CardContent className="pt-6">
                <Zap className="h-12 w-12 text-primary mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-4">Instant Responses</h4>
                <p className="text-muted-foreground">
                  Reduce response time by 80% with our proven automation templates that maintain a personal touch
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-8">
              <CardContent className="pt-6">
                <Users className="h-12 w-12 text-accent mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-4">Team Collaboration</h4>
                <p className="text-muted-foreground">
                  Share knowledge bases and templates across your team for consistent, professional communication
                </p>
              </CardContent>
            </Card>

            <Card className="text-center p-8">
              <CardContent className="pt-6">
                <Star className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                <h4 className="text-xl font-semibold mb-4">Proven Results</h4>
                <p className="text-muted-foreground">
                  Learn from top-rated strategies and templates used by successful creative agencies worldwide
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-foreground mb-6">
            Ready to Transform Your Customer Communication?
          </h3>
          <p className="text-xl text-muted-foreground mb-8">
            Access our complete library of automation templates, expert strategies, and collaborative tools
          </p>
          <Button 
            onClick={() => window.location.href = '/api/login'}
            className="bg-primary text-primary-foreground px-8 py-3 text-lg font-semibold hover:bg-primary/90"
          >
            Start Your Free Journey
            <ArrowRight className="ml-2 h-5 w-5" />
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <Logo size={24} />
                <span className="text-lg font-bold">CRM Spotlight</span>
              </div>
              <p className="text-gray-400 text-sm">
                Empowering creative professionals with automation tools and strategies for better customer relationships.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Templates</a></li>
                <li><a href="#" className="hover:text-white">Automation Guide</a></li>
                <li><a href="#" className="hover:text-white">Case Studies</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Community</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="#" className="hover:text-white">Forums</a></li>
                <li><a href="#" className="hover:text-white">Discord</a></li>
                <li><a href="#" className="hover:text-white">Events</a></li>
                <li><a href="#" className="hover:text-white">Newsletter</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Connect</h4>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white">Twitter</a>
                <a href="#" className="text-gray-400 hover:text-white">LinkedIn</a>
                <a href="#" className="text-gray-400 hover:text-white">YouTube</a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-sm text-gray-400">
            <p>&copy; 2024 CRM Spotlight. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
