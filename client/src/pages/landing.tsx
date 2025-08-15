import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Hospital, Users, Calendar, MessageSquare, FileText, Brain } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <nav className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Hospital className="h-8 w-8 text-primary mr-3" />
              <h1 className="text-xl font-semibold text-foreground">MedAgent Pro</h1>
            </div>
            <Button onClick={handleLogin} className="bg-primary hover:bg-primary/90">
              Sign In
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary/10 to-secondary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl font-bold tracking-tight text-foreground sm:text-6xl">
              AI-Powered Healthcare
              <span className="block text-primary">Management System</span>
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground max-w-2xl mx-auto">
              Streamline your medical practice with intelligent patient management, 
              appointment scheduling, secure messaging, and AI-assisted clinical documentation.
            </p>
            <div className="mt-10">
              <Button 
                onClick={handleLogin}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-lg px-8 py-3"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Everything you need to manage your practice
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Comprehensive tools designed for modern healthcare professionals
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <Users className="h-10 w-10 text-primary mb-4" />
                <CardTitle>Patient Management</CardTitle>
                <CardDescription>
                  Complete electronic medical records with secure document storage and easy patient search
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Calendar className="h-10 w-10 text-secondary mb-4" />
                <CardTitle>Smart Scheduling</CardTitle>
                <CardDescription>
                  Intelligent appointment booking with conflict prevention and automated reminders
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <MessageSquare className="h-10 w-10 text-accent mb-4" />
                <CardTitle>Secure Messaging</CardTitle>
                <CardDescription>
                  HIPAA-compliant communication between healthcare providers and patients
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Brain className="h-10 w-10 text-purple-600 mb-4" />
                <CardTitle>AI Clinical Assistant</CardTitle>
                <CardDescription>
                  AI-powered SOAP note generation and clinical decision support
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <FileText className="h-10 w-10 text-medical-teal mb-4" />
                <CardTitle>Digital Prescriptions</CardTitle>
                <CardDescription>
                  Electronic prescription management with drug interaction checking
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Hospital className="h-10 w-10 text-medical-red mb-4" />
                <CardTitle>Compliance Ready</CardTitle>
                <CardDescription>
                  Built with HIPAA compliance, audit trails, and data encryption
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </div>

      {/* Video Demo Section */}
      <div className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl mb-4">
              See MedAgent Pro in Action
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Watch how healthcare professionals are transforming their practice with our AI-powered platform
            </p>
          </div>
          
          <div className="relative mx-auto max-w-4xl">
            <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl shadow-2xl flex items-center justify-center">
              <div className="text-center">
                <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                  <div className="w-0 h-0 border-l-8 border-r-0 border-t-8 border-b-8 border-l-primary border-t-transparent border-b-transparent ml-2"></div>
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Product Demo Video</h3>
                <p className="text-muted-foreground">Click to watch the full demonstration</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Section */}
      <div className="py-24 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">10,000+</div>
              <div className="text-lg font-medium text-foreground mb-1">Healthcare Providers</div>
              <div className="text-muted-foreground">Trust our platform worldwide</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-secondary mb-2">99.9%</div>
              <div className="text-lg font-medium text-foreground mb-1">Uptime Reliability</div>
              <div className="text-muted-foreground">Enterprise-grade infrastructure</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-accent mb-2">24/7</div>
              <div className="text-lg font-medium text-foreground mb-1">Support Available</div>
              <div className="text-muted-foreground">Expert assistance when needed</div>
            </div>
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-24 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground sm:text-4xl">
              Trusted by Healthcare Professionals
            </h2>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="p-6">
              <CardContent className="p-0">
                <p className="text-muted-foreground mb-4">
                  "MedAgent Pro has revolutionized how we manage patient care. The AI-assisted documentation saves us hours every day."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold mr-3">
                    DR
                  </div>
                  <div>
                    <div className="font-medium text-foreground">Dr. Sarah Rodriguez</div>
                    <div className="text-sm text-muted-foreground">Internal Medicine</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="p-6">
              <CardContent className="p-0">
                <p className="text-muted-foreground mb-4">
                  "The appointment scheduling system with conflict prevention has eliminated double-bookings entirely. Game changer!"
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center text-white font-semibold mr-3">
                    DM
                  </div>
                  <div>
                    <div className="font-medium text-foreground">Dr. Michael Chen</div>
                    <div className="text-sm text-muted-foreground">Family Practice</div>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="p-6">
              <CardContent className="p-0">
                <p className="text-muted-foreground mb-4">
                  "Secure messaging and document management have improved our patient communication significantly."
                </p>
                <div className="flex items-center">
                  <div className="w-10 h-10 bg-accent rounded-full flex items-center justify-center text-white font-semibold mr-3">
                    NP
                  </div>
                  <div>
                    <div className="font-medium text-foreground">Nurse Practitioner Johnson</div>
                    <div className="text-sm text-muted-foreground">Cardiology Clinic</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-24 bg-gradient-to-r from-primary to-secondary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl mb-4">
            Ready to Transform Your Practice?
          </h2>
          <p className="text-lg text-white/90 max-w-2xl mx-auto mb-8">
            Join thousands of healthcare professionals who trust MedAgent Pro for their daily operations
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              onClick={handleLogin}
              size="lg"
              className="bg-white text-primary hover:bg-white/90 text-lg px-8 py-3"
            >
              Start Free Trial
            </Button>
            <Button 
              size="lg"
              variant="outline"
              className="border-white text-white hover:bg-white hover:text-primary text-lg px-8 py-3"
            >
              Schedule Demo
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-card border-t border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-muted-foreground">
            <p>&copy; 2024 MedAgent Pro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
