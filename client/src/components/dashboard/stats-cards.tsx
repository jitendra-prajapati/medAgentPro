import { Card, CardContent } from "@/components/ui/card";
import { Users, Calendar, MessageSquare, Pill } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { DashboardStats } from "@shared/schema";

export default function StatsCards() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  const cards = [
    {
      title: "Total Patients",
      value: stats?.totalPatients || 0,
      icon: Users,
      color: "text-primary",
    },
    {
      title: "Today's Appointments",
      value: stats?.todayAppointments || 0,
      icon: Calendar,
      color: "text-secondary",
    },
    {
      title: "Unread Messages",
      value: stats?.unreadMessages || 0,
      icon: MessageSquare,
      color: "text-accent",
    },
    {
      title: "Pending Prescriptions",
      value: stats?.pendingPrescriptions || 0,
      icon: Pill,
      color: "text-red-600",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="stats-card">
            <div className="animate-pulse">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-muted rounded mr-4"></div>
                <div className="space-y-2">
                  <div className="w-16 h-6 bg-muted rounded"></div>
                  <div className="w-24 h-4 bg-muted rounded"></div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <Card key={card.title} className="stats-card">
            <CardContent>
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <IconComponent className={`h-6 w-6 ${card.color}`} />
                </div>
                <div className="ml-4">
                  <p className="text-2xl font-semibold text-foreground">
                    {card.value.toLocaleString()}
                  </p>
                  <p className="text-sm text-muted-foreground">{card.title}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
