import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, ChevronLeft, ChevronRight, Clock, User, Plus } from "lucide-react";
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, parseISO } from "date-fns";
import { Appointment } from "@shared/schema";
import AppointmentForm from "./appointment-form";

interface CalendarViewProps {
  selectedDate?: Date;
  onDateSelect?: (date: Date) => void;
}

export default function CalendarView({ selectedDate, onDateSelect }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(selectedDate || new Date());
  const [selectedDay, setSelectedDay] = useState<Date>(selectedDate || new Date());

  const { data: appointments = [], isLoading } = useQuery<Appointment[]>({
    queryKey: ["/api/appointments"],
  });

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const daysInMonth = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get appointments for a specific day
  const getAppointmentsForDay = (day: Date) => {
    return appointments.filter(apt => {
      const aptDate = parseISO(apt.appointmentDate.toString());
      return isSameDay(aptDate, day) && apt.status !== 'cancelled';
    });
  };

  // Get appointments for selected day with time slots
  const getDaySchedule = (day: Date) => {
    const dayAppointments = getAppointmentsForDay(day);
    const timeSlots = [];
    
    // Generate time slots from 9 AM to 6 PM
    for (let hour = 9; hour <= 18; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        if (hour === 18 && minute > 0) break;
        
        const slotTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const slotAppointment = dayAppointments.find(apt => {
          const aptTime = format(parseISO(apt.appointmentDate.toString()), 'HH:mm');
          return aptTime === slotTime;
        });

        timeSlots.push({
          time: slotTime,
          appointment: slotAppointment,
          available: !slotAppointment
        });
      }
    }
    
    return timeSlots;
  };

  const handleDateSelect = (date: Date) => {
    setSelectedDay(date);
    onDateSelect?.(date);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled": return "bg-blue-500";
      case "completed": return "bg-green-500";
      case "cancelled": return "bg-red-500";
      case "no-show": return "bg-yellow-500";
      default: return "bg-gray-500";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "urgent": return "border-l-red-500";
      case "follow-up": return "border-l-yellow-500";
      case "checkup": return "border-l-green-500";
      case "consultation": return "border-l-blue-500";
      default: return "border-l-gray-500";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Calendar */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              {format(currentDate, 'MMMM yyyy')}
            </CardTitle>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() - 1)))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date())}
              >
                Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentDate(new Date(currentDate.setMonth(currentDate.getMonth() + 1)))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-7 gap-1 mb-4">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
              <div key={day} className="p-2 text-center text-sm font-medium text-muted-foreground">
                {day}
              </div>
            ))}
          </div>
          
          <div className="grid grid-cols-7 gap-1">
            {daysInMonth.map(day => {
              const dayAppointments = getAppointmentsForDay(day);
              const isSelected = isSameDay(day, selectedDay);
              const isToday = isSameDay(day, new Date());
              
              return (
                <Button
                  key={day.toISOString()}
                  variant={isSelected ? "default" : "ghost"}
                  className={`
                    h-16 w-full p-1 flex flex-col items-center justify-start
                    ${isToday && !isSelected ? 'ring-2 ring-primary' : ''}
                    ${isSelected ? 'bg-primary text-primary-foreground' : ''}
                  `}
                  onClick={() => handleDateSelect(day)}
                >
                  <span className="text-sm font-medium mb-1">
                    {format(day, 'd')}
                  </span>
                  {dayAppointments.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {dayAppointments.slice(0, 3).map((apt, idx) => (
                        <div
                          key={apt.id}
                          className={`w-1.5 h-1.5 rounded-full ${getStatusColor(apt.status)}`}
                        />
                      ))}
                      {dayAppointments.length > 3 && (
                        <span className="text-xs">+{dayAppointments.length - 3}</span>
                      )}
                    </div>
                  )}
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Day Schedule */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">
              {format(selectedDay, 'EEEE, MMM d')}
            </CardTitle>
            <AppointmentForm 
              trigger={
                <Button size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Book
                </Button>
              }
            />
          </div>
        </CardHeader>
        <CardContent className="max-h-[600px] overflow-y-auto">
          <div className="space-y-2">
            {getDaySchedule(selectedDay).map((slot, idx) => (
              <div
                key={idx}
                className={`
                  p-3 rounded-lg border-l-4 transition-colors
                  ${slot.available 
                    ? 'bg-green-50 border-l-green-500 hover:bg-green-100' 
                    : `bg-gray-50 ${getTypeColor(slot.appointment?.type || '')}`
                  }
                `}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                    <span className="font-medium">{slot.time}</span>
                  </div>
                  
                  {slot.available ? (
                    <Badge variant="secondary" className="text-xs">Available</Badge>
                  ) : (
                    <Badge className={`text-xs text-white ${getStatusColor(slot.appointment!.status)}`}>
                      {slot.appointment!.status}
                    </Badge>
                  )}
                </div>
                
                {slot.appointment && (
                  <div className="mt-2 text-sm">
                    <div className="flex items-center text-muted-foreground mb-1">
                      <User className="h-3 w-3 mr-1" />
                      Patient ID: {slot.appointment.patientId}
                    </div>
                    <div className="font-medium text-foreground">
                      {slot.appointment.type} - {slot.appointment.duration}min
                    </div>
                    {slot.appointment.symptoms && (
                      <div className="text-muted-foreground mt-1">
                        {slot.appointment.symptoms}
                      </div>
                    )}
                  </div>
                )}
                
                {slot.available && (
                  <AppointmentForm 
                    trigger={
                      <Button size="sm" variant="outline" className="mt-2 w-full">
                        Book {slot.time}
                      </Button>
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}