import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, User } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Appointment } from "@shared/schema";

export default function TodaysSchedule() {
  const { data: appointments, isLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments/today"],
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case "urgent": return "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
      case "follow-up": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "checkup": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      case "consultation": return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Today's Schedule</CardTitle>
          <Button variant="outline" size="sm">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="appointment-card">
                  <div className="flex-shrink-0">
                    <div className="h-2 w-2 bg-muted rounded-full mr-3"></div>
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted rounded w-1/3"></div>
                    <div className="h-3 bg-muted rounded w-1/2"></div>
                  </div>
                  <div className="space-y-2 text-right">
                    <div className="h-4 bg-muted rounded w-16"></div>
                    <div className="h-3 bg-muted rounded w-12"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : !appointments || appointments.length === 0 ? (
          <div className="text-center py-8">
            <User className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">No appointments today</h3>
            <p className="text-muted-foreground">Your schedule is clear for today.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {appointments.map((appointment: any) => (
              <div key={appointment.id} className="appointment-card">
                <div className="flex-shrink-0">
                  <div className={`h-2 w-2 rounded-full mr-3 ${
                    appointment.type === "urgent" ? "bg-red-500" :
                    appointment.type === "follow-up" ? "bg-yellow-500" :
                    appointment.type === "checkup" ? "bg-green-500" : "bg-blue-500"
                  }`}></div>
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-foreground">Patient ID: {appointment.patientId}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <p className="text-sm text-muted-foreground">{appointment.type}</p>
                        <Badge className={getTypeColor(appointment.type)} variant="secondary">
                          {appointment.type}
                        </Badge>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center text-sm font-medium text-foreground mb-1">
                        <Clock className="h-4 w-4 mr-1" />
                        {new Date(appointment.appointmentDate).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </div>
                      <p className="text-xs text-muted-foreground">{appointment.duration} min</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
