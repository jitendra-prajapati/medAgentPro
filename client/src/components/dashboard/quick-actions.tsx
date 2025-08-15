import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UserPlus, CalendarPlus, FileText, Brain } from "lucide-react";
import { Link } from "wouter";

export default function QuickActions() {
  const actions = [
    {
      title: "Add Patient",
      description: "Register new patient",
      icon: UserPlus,
      href: "/patients",
      color: "hover:border-primary hover:bg-blue-50 dark:hover:bg-blue-950/20",
      iconColor: "text-primary"
    },
    {
      title: "Schedule",
      description: "Book appointment",
      icon: CalendarPlus,
      href: "/appointments",
      color: "hover:border-secondary hover:bg-teal-50 dark:hover:bg-teal-950/20",
      iconColor: "text-secondary"
    },
    {
      title: "Prescribe",
      description: "Create prescription",
      icon: FileText,
      href: "/prescriptions",
      color: "hover:border-accent hover:bg-green-50 dark:hover:bg-green-950/20",
      iconColor: "text-accent"
    },
    {
      title: "AI Help",
      description: "Clinical assistance",
      icon: Brain,
      href: "/ai-assistant",
      color: "hover:border-purple-500 hover:bg-purple-50 dark:hover:bg-purple-950/20",
      iconColor: "text-purple-500"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          {actions.map((action) => {
            const IconComponent = action.icon;
            return (
              <Link key={action.title} href={action.href}>
                <Button
                  variant="outline"
                  className={`h-auto p-4 flex flex-col items-center space-y-2 border-2 border-dashed transition-colors ${action.color}`}
                >
                  <IconComponent className={`h-6 w-6 ${action.iconColor}`} />
                  <div className="text-center">
                    <div className="text-sm font-medium text-foreground">{action.title}</div>
                    <div className="text-xs text-muted-foreground">{action.description}</div>
                  </div>
                </Button>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
