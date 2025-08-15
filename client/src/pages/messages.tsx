import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import TopNavigation from "@/components/layout/top-navigation";
import Sidebar from "@/components/layout/sidebar";
import MessageComposer from "@/components/messages/message-composer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Search, Send, User, Plus, Clock, ArrowLeft } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Message } from "@shared/schema";
import { format, formatDistanceToNow } from "date-fns";

export default function Messages() {
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  const { data: messages, isLoading: messagesLoading } = useQuery<Message[]>({
    queryKey: ["/api/messages"],
    enabled: isAuthenticated,
  });

  const { data: unreadMessages } = useQuery<Message[]>({
    queryKey: ["/api/messages/unread"],
    enabled: isAuthenticated,
  });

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
            <h1 className="text-3xl font-semibold text-foreground mb-2">Messages</h1>
            <p className="text-muted-foreground">Secure communication with patients and colleagues.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Message List */}
            <div className="lg:col-span-1">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="flex items-center">
                      Conversations
                      {unreadMessages && unreadMessages.length > 0 && (
                        <Badge className="ml-2 bg-red-500">
                          {unreadMessages.length}
                        </Badge>
                      )}
                    </CardTitle>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                    <Input
                      placeholder="Search messages..."
                      className="pl-10"
                    />
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  {messagesLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                    </div>
                  ) : !messages || messages.length === 0 ? (
                    <div className="text-center py-8 px-4">
                      <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <h3 className="text-lg font-medium text-foreground mb-2">No messages</h3>
                      <p className="text-muted-foreground">Start a conversation with a patient or colleague.</p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      {messages.map((message: any) => (
                        <div key={message.id} className="message-item border-b border-border last:border-b-0 mx-4">
                          <div className="flex items-center space-x-3">
                            <User className="h-8 w-8 text-muted-foreground" />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-foreground truncate">
                                  From: {message.senderId}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                  {new Date(message.createdAt).toLocaleTimeString()}
                                </p>
                              </div>
                              <p className="text-sm text-muted-foreground truncate">
                                {message.content}
                              </p>
                            </div>
                            {!message.isRead && (
                              <div className="h-2 w-2 bg-primary rounded-full"></div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Message Thread */}
            <div className="lg:col-span-2">
              <Card className="h-[600px] flex flex-col">
                <CardHeader className="border-b border-border">
                  <CardTitle className="flex items-center">
                    <User className="h-5 w-5 mr-2" />
                    Select a conversation
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageSquare className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">No conversation selected</h3>
                    <p className="text-muted-foreground">Choose a conversation from the list to start messaging.</p>
                  </div>
                </CardContent>
                <div className="p-4 border-t border-border">
                  <div className="flex items-center space-x-2">
                    <Input 
                      placeholder="Type your message..."
                      disabled
                      className="flex-1"
                    />
                    <Button disabled>
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
