import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { format, parseISO } from "date-fns";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { 
  History,
  Calendar,
  FileText,
  Pill,
  Activity,
  Heart,
  Thermometer,
  Weight,
  Ruler,
  Eye,
  TrendingUp,
  Download,
  Filter,
  Search,
  Plus
} from "lucide-react";

interface PatientHistoryProps {
  patientId: string;
}

interface HistoryEntry {
  id: string;
  date: Date;
  type: "appointment" | "prescription" | "vitals" | "lab" | "imaging" | "note";
  title: string;
  description: string;
  provider: string;
  status?: string;
  data?: Record<string, any>;
}

interface VitalSigns {
  id: string;
  date: Date;
  bloodPressure: { systolic: number; diastolic: number };
  heartRate: number;
  temperature: number;
  weight: number;
  height: number;
  respiratoryRate: number;
  oxygenSaturation: number;
  notes?: string;
}

export default function PatientHistory({ patientId }: PatientHistoryProps) {
  const [activeTab, setActiveTab] = useState("timeline");
  const [selectedEntry, setSelectedEntry] = useState<HistoryEntry | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: historyEntries = [], isLoading: historyLoading } = useQuery<HistoryEntry[]>({
    queryKey: ["/api/patients", patientId, "history"],
  });

  const { data: vitals = [], isLoading: vitalsLoading } = useQuery<VitalSigns[]>({
    queryKey: ["/api/patients", patientId, "vitals"],
  });

  const { data: labResults = [], isLoading: labsLoading } = useQuery({
    queryKey: ["/api/patients", patientId, "labs"],
  });

  const { data: medications = [], isLoading: medsLoading } = useQuery({
    queryKey: ["/api/patients", patientId, "medications"],
  });

  // Generate sample data for demonstration
  const generateSampleHistory = (): HistoryEntry[] => {
    const sampleData = [
      {
        id: "hist_1",
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
        type: "appointment" as const,
        title: "Follow-up Consultation",
        description: "Routine follow-up for hypertension management",
        provider: "Dr. Sarah Johnson",
        status: "completed",
        data: { duration: 30, symptoms: "Patient reports feeling well" }
      },
      {
        id: "hist_2",
        date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000),
        type: "prescription" as const,
        title: "Medication Refill",
        description: "Lisinopril 10mg refilled for hypertension",
        provider: "Dr. Sarah Johnson",
        status: "active",
        data: { medication: "Lisinopril", dosage: "10mg", frequency: "once daily" }
      },
      {
        id: "hist_3",
        date: new Date(Date.now() - 21 * 24 * 60 * 60 * 1000),
        type: "lab" as const,
        title: "Blood Work Results",
        description: "Complete metabolic panel - all values within normal range",
        provider: "LabCorp",
        status: "normal",
        data: { glucose: 95, cholesterol: 180, hdl: 55, ldl: 110 }
      },
      {
        id: "hist_4",
        date: new Date(Date.now() - 28 * 24 * 60 * 60 * 1000),
        type: "vitals" as const,
        title: "Vital Signs Check",
        description: "Blood pressure slightly elevated, weight stable",
        provider: "Nurse Williams",
        status: "attention",
        data: { bp: "138/82", hr: 72, temp: 98.6, weight: 165 }
      },
      {
        id: "hist_5",
        date: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
        type: "imaging" as const,
        title: "Chest X-Ray",
        description: "Clear lung fields, no acute findings",
        provider: "Radiology Associates",
        status: "normal",
        data: { study: "Chest X-Ray", findings: "Normal" }
      }
    ];
    return sampleData;
  };

  const generateSampleVitals = (): VitalSigns[] => {
    const vitalsData = [];
    for (let i = 0; i < 12; i++) {
      vitalsData.push({
        id: `vitals_${i}`,
        date: new Date(Date.now() - i * 30 * 24 * 60 * 60 * 1000),
        bloodPressure: { 
          systolic: 120 + Math.floor(Math.random() * 20), 
          diastolic: 80 + Math.floor(Math.random() * 10) 
        },
        heartRate: 65 + Math.floor(Math.random() * 20),
        temperature: 97.8 + Math.random() * 1.5,
        weight: 165 + Math.floor(Math.random() * 10) - 5,
        height: 170,
        respiratoryRate: 16 + Math.floor(Math.random() * 6),
        oxygenSaturation: 96 + Math.floor(Math.random() * 4),
        notes: i === 0 ? "Patient reports feeling well" : undefined
      });
    }
    return vitalsData;
  };

  const displayHistory = historyEntries.length > 0 ? historyEntries : generateSampleHistory();
  const displayVitals = vitals.length > 0 ? vitals : generateSampleVitals();

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "appointment": return <Calendar className="h-4 w-4" />;
      case "prescription": return <Pill className="h-4 w-4" />;
      case "vitals": return <Activity className="h-4 w-4" />;
      case "lab": return <FileText className="h-4 w-4" />;
      case "imaging": return <Eye className="h-4 w-4" />;
      case "note": return <FileText className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "appointment": return "text-blue-600 bg-blue-50";
      case "prescription": return "text-green-600 bg-green-50";
      case "vitals": return "text-orange-600 bg-orange-50";
      case "lab": return "text-purple-600 bg-purple-50";
      case "imaging": return "text-indigo-600 bg-indigo-50";
      case "note": return "text-gray-600 bg-gray-50";
      default: return "text-gray-600 bg-gray-50";
    }
  };

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    
    const variants = {
      completed: "bg-green-500",
      active: "bg-blue-500",
      normal: "bg-green-500",
      attention: "bg-yellow-500",
      abnormal: "bg-red-500",
      pending: "bg-gray-500"
    };
    
    return (
      <Badge className={`text-white ${variants[status as keyof typeof variants] || variants.pending}`}>
        {status}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <History className="h-6 w-6 text-primary mr-3" />
          <div>
            <h2 className="text-xl font-semibold text-foreground">Patient History</h2>
            <p className="text-sm text-muted-foreground">Complete medical history and trends</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Filter className="h-4 w-4 mr-1" />
            Filter
          </Button>
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-1" />
            Export
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="timeline">Timeline</TabsTrigger>
          <TabsTrigger value="vitals">Vitals</TabsTrigger>
          <TabsTrigger value="medications">Medications</TabsTrigger>
          <TabsTrigger value="summary">Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="timeline" className="space-y-4">
          <ScrollArea className="h-96">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-border"></div>
              
              <div className="space-y-6">
                {displayHistory.map((entry, index) => (
                  <div key={entry.id} className="relative flex items-start space-x-4">
                    {/* Timeline dot */}
                    <div className={`
                      flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center
                      ${getTypeColor(entry.type)} relative z-10
                    `}>
                      {getTypeIcon(entry.type)}
                    </div>
                    
                    {/* Content */}
                    <Card className="flex-1 cursor-pointer hover:shadow-md transition-shadow"
                          onClick={() => setSelectedEntry(entry)}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-medium text-foreground">{entry.title}</h3>
                          <div className="flex items-center space-x-2">
                            {getStatusBadge(entry.status)}
                            <span className="text-xs text-muted-foreground">
                              {format(entry.date, 'MMM d, yyyy')}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{entry.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">Provider: {entry.provider}</span>
                          <Button variant="ghost" size="sm" className="h-6 px-2 text-xs">
                            View Details
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                ))}
              </div>
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="vitals" className="space-y-4">
          {/* Vital Signs Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Heart className="h-5 w-5 mr-2 text-red-500" />
                  Blood Pressure Trend
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {displayVitals.slice(0, 6).map((vital, index) => (
                    <div key={vital.id} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {format(vital.date, 'MMM d')}
                      </span>
                      <div className="flex items-center space-x-2">
                        <Badge variant={
                          vital.bloodPressure.systolic > 140 || vital.bloodPressure.diastolic > 90 
                            ? "destructive" : "secondary"
                        }>
                          {vital.bloodPressure.systolic}/{vital.bloodPressure.diastolic}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center">
                  <Weight className="h-5 w-5 mr-2 text-blue-500" />
                  Weight Tracking
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {displayVitals.slice(0, 6).map((vital, index) => (
                    <div key={vital.id} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {format(vital.date, 'MMM d')}
                      </span>
                      <Badge variant="secondary">
                        {vital.weight} lbs
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Latest Vitals */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Latest Vital Signs</CardTitle>
            </CardHeader>
            <CardContent>
              {displayVitals.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <Heart className="h-6 w-6 text-red-500 mx-auto mb-2" />
                    <div className="text-sm text-muted-foreground">Blood Pressure</div>
                    <div className="font-semibold">
                      {displayVitals[0].bloodPressure.systolic}/{displayVitals[0].bloodPressure.diastolic}
                    </div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <Activity className="h-6 w-6 text-blue-500 mx-auto mb-2" />
                    <div className="text-sm text-muted-foreground">Heart Rate</div>
                    <div className="font-semibold">{displayVitals[0].heartRate} bpm</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <Thermometer className="h-6 w-6 text-green-500 mx-auto mb-2" />
                    <div className="text-sm text-muted-foreground">Temperature</div>
                    <div className="font-semibold">{displayVitals[0].temperature.toFixed(1)}°F</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <Weight className="h-6 w-6 text-purple-500 mx-auto mb-2" />
                    <div className="text-sm text-muted-foreground">Weight</div>
                    <div className="font-semibold">{displayVitals[0].weight} lbs</div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <Pill className="h-5 w-5 mr-2 text-green-500" />
                Current Medications
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Lisinopril 10mg</div>
                    <div className="text-sm text-muted-foreground">Once daily - Hypertension</div>
                  </div>
                  <Badge className="bg-green-500 text-white">Active</Badge>
                </div>
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Metformin 500mg</div>
                    <div className="text-sm text-muted-foreground">Twice daily with meals - Diabetes</div>
                  </div>
                  <Badge className="bg-green-500 text-white">Active</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="summary" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-6 text-center">
                <TrendingUp className="h-8 w-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">24</div>
                <div className="text-sm text-muted-foreground">Total Visits</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <Pill className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">2</div>
                <div className="text-sm text-muted-foreground">Active Medications</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 text-center">
                <FileText className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">8</div>
                <div className="text-sm text-muted-foreground">Lab Results</div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Entry Details Dialog */}
      {selectedEntry && (
        <Dialog open={!!selectedEntry} onOpenChange={() => setSelectedEntry(null)}>
          <DialogContent className="sm:max-w-[600px]">
            <DialogHeader>
              <DialogTitle className="flex items-center">
                {getTypeIcon(selectedEntry.type)}
                <span className="ml-2">{selectedEntry.title}</span>
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Details</h4>
                <p className="text-muted-foreground">{selectedEntry.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-sm font-medium">Date:</span>
                  <p className="text-sm text-muted-foreground">
                    {format(selectedEntry.date, 'MMMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <span className="text-sm font-medium">Provider:</span>
                  <p className="text-sm text-muted-foreground">{selectedEntry.provider}</p>
                </div>
              </div>
              {selectedEntry.data && (
                <div>
                  <h4 className="font-medium mb-2">Additional Information</h4>
                  <div className="bg-muted p-3 rounded-lg">
                    {Object.entries(selectedEntry.data).map(([key, value]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                        <span>{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}