import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  MessageSquare, 
  Pill, 
  FolderOpen, 
  Brain,
  BarChart3,
  Settings,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";

function SidebarContent() {
  const [location] = useLocation();

  const navigation = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard, current: location === "/" },
    { name: "Patients", href: "/patients", icon: Users, current: location === "/patients" },
    { name: "Appointments", href: "/appointments", icon: Calendar, current: location === "/appointments" },
    { name: "Messages", href: "/messages", icon: MessageSquare, current: location === "/messages", badge: 2 },
    { name: "Prescriptions", href: "/prescriptions", icon: Pill, current: location === "/prescriptions" },
    { name: "Documents", href: "/documents", icon: FolderOpen, current: location === "/documents" },
    { name: "AI Assistant", href: "/ai-assistant", icon: Brain, current: location === "/ai-assistant" },
  ];

  const secondaryNavigation = [
    { name: "Analytics", href: "/analytics", icon: BarChart3, current: location === "/analytics" },
    { name: "Settings", href: "/settings", icon: Settings, current: location === "/settings" },
  ];

  return (
    <nav className="mt-8 px-4 h-full">
      <ul className="space-y-2">
        {navigation.map((item) => {
          const IconComponent = item.icon;
          return (
            <li key={item.name}>
              <Link href={item.href}>
                <div className={cn(
                  "sidebar-nav-item",
                  item.current ? "sidebar-nav-item-active" : "sidebar-nav-item-inactive"
                )}>
                  <IconComponent className="h-5 w-5 mr-3" />
                  {item.name}
                  {item.badge && (
                    <Badge className="ml-auto bg-red-500 text-white h-5 w-5 flex items-center justify-center p-0 text-xs">
                      {item.badge}
                    </Badge>
                  )}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
      
      <div className="mt-8 pt-6 border-t border-border">
        <ul className="space-y-2">
          {secondaryNavigation.map((item) => {
            const IconComponent = item.icon;
            return (
              <li key={item.name}>
                <Link href={item.href}>
                  <div className={cn(
                    "sidebar-nav-item",
                    item.current ? "sidebar-nav-item-active" : "sidebar-nav-item-inactive"
                  )}>
                    <IconComponent className="h-5 w-5 mr-3" />
                    {item.name}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}

export default function Sidebar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile sidebar */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button
            variant="ghost"
            className="lg:hidden fixed top-4 left-4 z-40 p-2"
            size="sm"
          >
            <Menu className="h-6 w-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="bg-card h-full">
            <SidebarContent />
          </div>
        </SheetContent>
      </Sheet>

      {/* Desktop sidebar */}
      <aside className="hidden lg:block w-64 bg-card shadow-sm border-r border-border overflow-y-auto h-screen sticky top-0">
        <SidebarContent />
      </aside>
    </>
  );
}
