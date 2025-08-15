import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import TopNavigation from "@/components/layout/top-navigation";
import Sidebar from "@/components/layout/sidebar";
import StatsCards from "@/components/dashboard/stats-cards";
import TodaysSchedule from "@/components/dashboard/todays-schedule";
import RecentMessages from "@/components/dashboard/recent-messages";
import QuickActions from "@/components/dashboard/quick-actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Brain, FileText, Search, Lightbulb } from "lucide-react";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNavigation />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-semibold text-foreground mb-2">Dashboard</h1>
            <p className="text-muted-foreground">Welcome back. Here's your overview for today.</p>
          </div>

          <StatsCards />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
            <div className="lg:col-span-2">
              <TodaysSchedule />
            </div>
            <div className="space-y-6">
              <RecentMessages />
              <QuickActions />
            </div>
          </div>

          {/* AI Assistant Panel */}
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border-purple-200 dark:from-purple-950/20 dark:to-blue-950/20">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Brain className="h-6 w-6 text-purple-600 mr-3" />
                  <div>
                    <CardTitle className="text-lg">AI Medical Assistant</CardTitle>
                    <CardDescription>
                      Get help with SOAP notes, diagnoses, and medical research
                    </CardDescription>
                  </div>
                </div>
                <Button className="bg-purple-600 hover:bg-purple-700">
                  Start Consultation
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <FileText className="h-5 w-5 text-blue-600 mb-2" />
                    <h3 className="font-medium text-foreground mb-1">SOAP Notes</h3>
                    <p className="text-sm text-muted-foreground">AI-assisted clinical documentation</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <Search className="h-5 w-5 text-green-600 mb-2" />
                    <h3 className="font-medium text-foreground mb-1">Medical Research</h3>
                    <p className="text-sm text-muted-foreground">Latest clinical guidelines and studies</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4">
                    <Lightbulb className="h-5 w-5 text-orange-600 mb-2" />
                    <h3 className="font-medium text-foreground mb-1">Diagnostic Support</h3>
                    <p className="text-sm text-muted-foreground">Evidence-based recommendations</p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
