import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { 
  Bell, 
  Clock, 
  Calendar, 
  MessageSquare, 
  FileText, 
  AlertTriangle,
  CheckCircle,
  X,
  Settings
} from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";

interface Notification {
  id: string;
  type: "appointment" | "message" | "prescription" | "document" | "system" | "reminder";
  title: string;
  message: string;
  priority: "low" | "normal" | "high" | "urgent";
  isRead: boolean;
  createdAt: Date;
  actionUrl?: string;
  metadata?: Record<string, any>;
}

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: notifications = [], isLoading } = useQuery<Notification[]>({
    queryKey: ["/api/notifications"],
    refetchInterval: 30000, // Poll every 30 seconds
  });

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return await apiRequest(`/api/notifications/${notificationId}/read`, "PATCH");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const markAllAsReadMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/notifications/read-all", "PATCH");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
      toast({
        title: "Success",
        description: "All notifications marked as read",
      });
    },
  });

  const deleteNotificationMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      return await apiRequest(`/api/notifications/${notificationId}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications"] });
    },
  });

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "appointment": return <Calendar className="h-4 w-4" />;
      case "message": return <MessageSquare className="h-4 w-4" />;
      case "prescription": return <FileText className="h-4 w-4" />;
      case "document": return <FileText className="h-4 w-4" />;
      case "reminder": return <Clock className="h-4 w-4" />;
      case "system": return <Settings className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "text-red-600 bg-red-50 border-red-200";
      case "high": return "text-orange-600 bg-orange-50 border-orange-200";
      case "normal": return "text-blue-600 bg-blue-50 border-blue-200";
      case "low": return "text-gray-600 bg-gray-50 border-gray-200";
      default: return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-500";
      case "high": return "bg-orange-500";
      case "normal": return "bg-blue-500";
      case "low": return "bg-gray-500";
      default: return "bg-blue-500";
    }
  };

  const handleNotificationClick = (notification: Notification) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate(notification.id);
    }
    
    if (notification.actionUrl) {
      // Navigate to the action URL (you'd use your router here)
      window.location.href = notification.actionUrl;
    }
  };

  // Generate sample notifications for demonstration
  const generateSampleNotifications = (): Notification[] => {
    return [
      {
        id: "notif_1",
        type: "appointment",
        title: "Upcoming Appointment",
        message: "You have an appointment with Patient Jane Doe in 30 minutes",
        priority: "high",
        isRead: false,
        createdAt: new Date(Date.now() - 15 * 60 * 1000),
        actionUrl: "/appointments",
        metadata: { patientId: "p1", appointmentId: "apt_001" }
      },
      {
        id: "notif_2",
        type: "message",
        title: "New Message",
        message: "You have received a new message from Dr. Sarah Johnson",
        priority: "normal",
        isRead: false,
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
        actionUrl: "/messages",
      },
      {
        id: "notif_3",
        type: "prescription",
        title: "Prescription Ready",
        message: "Prescription for Bob Wilson has been processed and is ready for pickup",
        priority: "normal",
        isRead: true,
        createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000),
        actionUrl: "/prescriptions",
      },
      {
        id: "notif_4",
        type: "document",
        title: "Lab Results Available",
        message: "New lab results have been uploaded for Sarah Johnson",
        priority: "high",
        isRead: false,
        createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000),
        actionUrl: "/documents",
      },
      {
        id: "notif_5",
        type: "system",
        title: "System Maintenance",
        message: "Scheduled maintenance will occur tonight from 2:00 AM to 4:00 AM EST",
        priority: "low",
        isRead: true,
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      },
      {
        id: "notif_6",
        type: "reminder",
        title: "Daily Report Due",
        message: "Don't forget to submit your daily patient report by 5:00 PM",
        priority: "normal",
        isRead: false,
        createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000),
      }
    ];
  };

  // Use sample data if no real notifications
  const displayNotifications = notifications.length > 0 ? notifications : generateSampleNotifications();
  const displayUnreadCount = notifications.length > 0 ? unreadCount : displayNotifications.filter(n => !n.isRead).length;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="sm" className="relative p-2">
          <Bell className="h-5 w-5" />
          {displayUnreadCount > 0 && (
            <Badge className={`absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs ${getPriorityBadgeColor("urgent")} text-white`}>
              {displayUnreadCount > 99 ? "99+" : displayUnreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      
      <PopoverContent className="w-80 p-0" align="end">
        <Card className="border-0 shadow-none">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Notifications</CardTitle>
              <div className="flex items-center space-x-2">
                {displayUnreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markAllAsReadMutation.mutate()}
                    disabled={markAllAsReadMutation.isPending}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Mark all read
                  </Button>
                )}
                <Badge variant="secondary">
                  {displayUnreadCount} new
                </Badge>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <ScrollArea className="h-96">
              {displayNotifications.length === 0 ? (
                <div className="p-6 text-center text-muted-foreground">
                  <Bell className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No notifications</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {displayNotifications.map((notification) => (
                    <div
                      key={notification.id}
                      className={`
                        p-3 hover:bg-muted cursor-pointer transition-colors border-l-2
                        ${notification.isRead ? 'opacity-60' : ''}
                        ${getPriorityColor(notification.priority)}
                      `}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-2 flex-1">
                          <div className="mt-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className={`text-sm font-medium ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {notification.title}
                              </p>
                              {!notification.isRead && (
                                <div className="w-2 h-2 bg-primary rounded-full ml-2 flex-shrink-0"></div>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground mt-2">
                              {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
                            </p>
                          </div>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          className="ml-2 h-6 w-6 p-0 opacity-0 group-hover:opacity-100"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotificationMutation.mutate(notification.id);
                          }}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </PopoverContent>
    </Popover>
  );
}