import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { 
  Brain,
  Send,
  FileText,
  Search,
  Lightbulb,
  Heart,
  Pill,
  Stethoscope,
  Activity,
  Eye,
  Bone,
  Baby,
  User,
  Loader2,
  Copy,
  Download,
  RefreshCw
} from "lucide-react";

const aiQuerySchema = z.object({
  category: z.string().min(1, "Please select a category"),
  subcategory: z.string().optional(),
  query: z.string().min(10, "Query must be at least 10 characters"),
  context: z.string().optional(),
});

type AIQueryData = z.infer<typeof aiQuerySchema>;

interface ConversationItem {
  id: string;
  type: "user" | "assistant";
  content: string;
  category: string;
  subcategory?: string;
  timestamp: Date;
}

export default function AIAssistant() {
  const [conversation, setConversation] = useState<ConversationItem[]>([]);
  const { toast } = useToast();

  const form = useForm<AIQueryData>({
    resolver: zodResolver(aiQuerySchema),
    defaultValues: {
      category: "",
      query: "",
      context: "",
    },
  });

  const categories = {
    "soap-notes": {
      label: "SOAP Notes",
      icon: <FileText className="h-4 w-4" />,
      subcategories: [
        { value: "generate", label: "Generate SOAP Note" },
        { value: "review", label: "Review & Improve" },
        { value: "template", label: "Create Template" },
      ]
    },
    "diagnosis": {
      label: "Diagnosis Support",
      icon: <Stethoscope className="h-4 w-4" />,
      subcategories: [
        { value: "differential", label: "Differential Diagnosis" },
        { value: "symptom-analysis", label: "Symptom Analysis" },
        { value: "red-flags", label: "Red Flag Assessment" },
      ]
    },
    "treatment": {
      label: "Treatment Planning",
      icon: <Pill className="h-4 w-4" />,
      subcategories: [
        { value: "medication", label: "Medication Recommendations" },
        { value: "therapy", label: "Treatment Options" },
        { value: "monitoring", label: "Follow-up Plan" },
      ]
    },
    "cardiology": {
      label: "Cardiology",
      icon: <Heart className="h-4 w-4" />,
      subcategories: [
        { value: "ecg-interpretation", label: "ECG Interpretation" },
        { value: "chest-pain", label: "Chest Pain Workup" },
        { value: "heart-failure", label: "Heart Failure Management" },
      ]
    },
    "pulmonology": {
      label: "Pulmonology",
      icon: <Activity className="h-4 w-4" />,
      subcategories: [
        { value: "respiratory", label: "Respiratory Symptoms" },
        { value: "asthma-copd", label: "Asthma/COPD Management" },
        { value: "chest-imaging", label: "Chest X-ray Analysis" },
      ]
    },
    "ophthalmology": {
      label: "Ophthalmology",
      icon: <Eye className="h-4 w-4" />,
      subcategories: [
        { value: "visual-complaints", label: "Visual Complaints" },
        { value: "eye-exam", label: "Eye Examination Findings" },
        { value: "retinal", label: "Retinal Conditions" },
      ]
    },
    "orthopedics": {
      label: "Orthopedics",
      icon: <Bone className="h-4 w-4" />,
      subcategories: [
        { value: "joint-pain", label: "Joint Pain Assessment" },
        { value: "fractures", label: "Fracture Management" },
        { value: "sports-injuries", label: "Sports Injuries" },
      ]
    },
    "pediatrics": {
      label: "Pediatrics",
      icon: <Baby className="h-4 w-4" />,
      subcategories: [
        { value: "growth-development", label: "Growth & Development" },
        { value: "pediatric-dosing", label: "Pediatric Dosing" },
        { value: "vaccinations", label: "Vaccination Schedules" },
      ]
    },
    "research": {
      label: "Medical Research",
      icon: <Search className="h-4 w-4" />,
      subcategories: [
        { value: "literature-review", label: "Literature Review" },
        { value: "guidelines", label: "Clinical Guidelines" },
        { value: "drug-interactions", label: "Drug Interactions" },
      ]
    }
  };

  const aiMutation = useMutation({
    mutationFn: async (data: AIQueryData) => {
      // Add user message to conversation
      const userMessage: ConversationItem = {
        id: Date.now().toString(),
        type: "user",
        content: data.query,
        category: data.category,
        subcategory: data.subcategory,
        timestamp: new Date(),
      };
      setConversation(prev => [...prev, userMessage]);

      // Make API call
      const response = await apiRequest("/api/ai/clinical-assistance", "POST", {
        category: data.category,
        subcategory: data.subcategory,
        query: data.query,
        context: data.context,
      });

      return { response: response.response, userMessage };
    },
    onSuccess: (data) => {
      // Add assistant response to conversation
      const assistantMessage: ConversationItem = {
        id: (Date.now() + 1).toString(),
        type: "assistant",
        content: data.response,
        category: data.userMessage.category,
        subcategory: data.userMessage.subcategory,
        timestamp: new Date(),
      };
      setConversation(prev => [...prev, assistantMessage]);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to get AI response",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AIQueryData) => {
    aiMutation.mutate(data);
  };

  const handleCopyResponse = (content: string) => {
    navigator.clipboard.writeText(content);
    toast({
      title: "Copied",
      description: "Response copied to clipboard",
    });
  };

  const clearConversation = () => {
    setConversation([]);
    toast({
      title: "Cleared",
      description: "Conversation history cleared",
    });
  };

  const selectedCategory = form.watch("category");
  const availableSubcategories = selectedCategory ? categories[selectedCategory as keyof typeof categories]?.subcategories || [] : [];

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Brain className="h-6 w-6 text-purple-600 mr-3" />
          <div>
            <h2 className="text-xl font-semibold text-foreground">AI Medical Assistant</h2>
            <p className="text-sm text-muted-foreground">Get AI-powered clinical insights and support</p>
          </div>
        </div>
        {conversation.length > 0 && (
          <Button variant="outline" size="sm" onClick={clearConversation}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Clear
          </Button>
        )}
      </div>

      {/* Category Selection Quick Access */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 mb-6">
        {Object.entries(categories).map(([key, category]) => (
          <Button
            key={key}
            variant={selectedCategory === key ? "default" : "outline"}
            size="sm"
            className="flex items-center justify-center space-x-2 p-3"
            onClick={() => {
              form.setValue("category", key);
              form.setValue("subcategory", "");
            }}
          >
            {category.icon}
            <span className="hidden sm:inline text-xs">{category.label}</span>
          </Button>
        ))}
      </div>

      {/* Conversation History */}
      {conversation.length > 0 && (
        <Card className="flex-1 mb-6">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Conversation</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-64 lg:h-96 px-6 pb-4">
              <div className="space-y-4">
                {conversation.map((item) => (
                  <div key={item.id} className={`flex ${item.type === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`
                      max-w-[80%] rounded-lg p-4 
                      ${item.type === "user" 
                        ? "bg-primary text-primary-foreground ml-8" 
                        : "bg-muted mr-8"
                      }
                    `}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {item.type === "user" ? (
                            <User className="h-4 w-4" />
                          ) : (
                            <Brain className="h-4 w-4" />
                          )}
                          <span className="text-sm font-medium">
                            {item.type === "user" ? "You" : "AI Assistant"}
                          </span>
                          {item.category && (
                            <Badge variant="secondary" className="text-xs">
                              {categories[item.category as keyof typeof categories]?.label}
                            </Badge>
                          )}
                        </div>
                        {item.type === "assistant" && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => handleCopyResponse(item.content)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                      <div className="text-sm whitespace-pre-wrap">{item.content}</div>
                      <div className="text-xs opacity-75 mt-2">
                        {item.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Query Form */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ask the AI Assistant</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {Object.entries(categories).map(([key, category]) => (
                            <SelectItem key={key} value={key}>
                              <div className="flex items-center space-x-2">
                                {category.icon}
                                <span>{category.label}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="subcategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subcategory (Optional)</FormLabel>
                      <Select 
                        onValueChange={field.onChange} 
                        value={field.value}
                        disabled={!selectedCategory || availableSubcategories.length === 0}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select subcategory" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {availableSubcategories.map((sub) => (
                            <SelectItem key={sub.value} value={sub.value}>
                              {sub.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="query"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Your Question</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Describe your clinical question, symptoms, case details, or what you need help with..."
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="context"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Additional Context (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Patient history, examination findings, lab results, or other relevant context..."
                        className="min-h-[60px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end">
                <Button type="submit" disabled={aiMutation.isPending}>
                  {aiMutation.isPending ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Ask AI Assistant
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}