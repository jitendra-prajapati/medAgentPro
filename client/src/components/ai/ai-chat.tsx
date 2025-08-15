import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, FileText, Lightbulb, Pill, Search } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { SOAPNote, AIResponse } from "@shared/schema";

interface AIChatProps {
  feature: string;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

export default function AIChat({ feature }: AIChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [context, setContext] = useState("");
  const { toast } = useToast();

  const getFeatureConfig = (feature: string) => {
    switch (feature) {
      case "soap-notes":
        return {
          title: "SOAP Notes Generation",
          icon: FileText,
          placeholder: "Paste consultation transcript here...",
          endpoint: "/api/clinical-notes/generate",
        };
      case "clinical-assistance":
        return {
          title: "Clinical Decision Support",
          icon: Lightbulb,
          placeholder: "Ask about symptoms, diagnoses, treatment options...",
          endpoint: "/api/ai/clinical-assistance",
        };
      case "prescription-help":
        return {
          title: "Prescription Assistance",
          icon: Pill,
          placeholder: "Describe symptoms and patient details for medication suggestions...",
          endpoint: "/api/ai/prescription-suggestions",
        };
      case "research":
        return {
          title: "Medical Research",
          icon: Search,
          placeholder: "Ask about medical research, guidelines, or evidence...",
          endpoint: "/api/ai/clinical-assistance",
        };
      default:
        return {
          title: "AI Assistant",
          icon: Bot,
          placeholder: "How can I help you today?",
          endpoint: "/api/ai/clinical-assistance",
        };
    }
  };

  const config = getFeatureConfig(feature);
  const IconComponent = config.icon;

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { query: string; context?: string }) => {
      if (feature === "soap-notes") {
        // For SOAP notes, we need different parameters
        return await apiRequest("POST", "/api/clinical-notes/generate", {
          transcript: data.query,
          appointmentId: "temp-id", // This would normally come from context
          patientHistory: data.context,
        });
      } else if (feature === "prescription-help") {
        // Extract patient details from the query for prescription help
        const response = await apiRequest("POST", "/api/ai/prescription-suggestions", {
          symptoms: data.query,
          patientAge: 35, // This would normally come from patient context
          allergies: data.context,
        });
        return response;
      } else {
        // For clinical assistance and research
        const response = await apiRequest("POST", "/api/ai/clinical-assistance", {
          query: data.query,
          context: data.context,
        });
        return response;
      }
    },
    onSuccess: (response: any) => {
      let assistantMessage: string;
      
      if (feature === "soap-notes") {
        // Format SOAP note response
        assistantMessage = `**SOAP Note Generated:**

**Subjective:** ${response.subjective || "Not provided"}

**Objective:** ${response.objective || "Not provided"}

**Assessment:** ${response.assessment || "Not provided"}

**Plan:** ${response.plan || "Not provided"}`;
      } else if (feature === "prescription-help") {
        // Format prescription suggestions
        const suggestions = response.suggestions || [];
        assistantMessage = suggestions.length > 0 
          ? `**Medication Suggestions:**\n\n${suggestions.map((suggestion: string, i: number) => `${i + 1}. ${suggestion}`).join('\n')}\n\n*Please verify all suggestions with current clinical guidelines and patient-specific factors.*`
          : "No specific medication suggestions could be generated. Please consult current clinical guidelines.";
      } else {
        // Regular clinical assistance response
        assistantMessage = response.response || "I apologize, but I couldn't generate a response. Please try rephrasing your question.";
      }

      const newAssistantMessage: ChatMessage = {
        id: Date.now().toString() + "-assistant",
        role: "assistant",
        content: assistantMessage,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, newAssistantMessage]);
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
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
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = () => {
    if (!input.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: input,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    
    sendMessageMutation.mutate({
      query: input,
      context: context || undefined,
    });

    setInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Context Input for SOAP Notes and Prescription Help */}
      {(feature === "soap-notes" || feature === "prescription-help") && (
        <div className="p-4 border-b border-border bg-muted/20">
          <label className="text-sm font-medium mb-2 block">
            {feature === "soap-notes" ? "Patient History (Optional)" : "Known Allergies (Optional)"}
          </label>
          <Textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            placeholder={
              feature === "soap-notes" 
                ? "Previous medical history, current medications, etc."
                : "List any known allergies or contraindications"
            }
            className="min-h-[60px]"
          />
        </div>
      )}

      {/* Chat Messages */}
      <ScrollArea className="flex-1 p-4">
        {messages.length === 0 ? (
          <div className="text-center py-8">
            <IconComponent className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">{config.title}</h3>
            <p className="text-muted-foreground mb-4">
              {feature === "soap-notes" && "Provide a consultation transcript to generate structured SOAP notes."}
              {feature === "clinical-assistance" && "Ask for clinical guidance, differential diagnoses, or treatment recommendations."}
              {feature === "prescription-help" && "Get medication suggestions based on symptoms and patient information."}
              {feature === "research" && "Search for medical research, clinical guidelines, and evidence-based information."}
            </p>
            <div className="flex flex-wrap gap-2 justify-center">
              <Badge variant="secondary">Evidence-Based</Badge>
              <Badge variant="secondary">HIPAA Compliant</Badge>
              <Badge variant="secondary">Clinical Support</Badge>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <Card className={`max-w-[80%] ${
                  message.role === "user" 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted"
                }`}>
                  <CardContent className="p-3">
                    <div className="flex items-start space-x-2">
                      {message.role === "assistant" ? (
                        <Bot className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      ) : (
                        <User className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      )}
                      <div className="flex-1">
                        <pre className="whitespace-pre-wrap text-sm font-sans">
                          {message.content}
                        </pre>
                        <p className={`text-xs mt-2 ${
                          message.role === "user" 
                            ? "text-primary-foreground/70" 
                            : "text-muted-foreground"
                        }`}>
                          {message.timestamp.toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Input Area */}
      <div className="p-4 border-t border-border">
        <div className="flex items-end space-x-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={config.placeholder}
            className="flex-1 min-h-[60px] max-h-[120px]"
            disabled={sendMessageMutation.isPending}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!input.trim() || sendMessageMutation.isPending}
            size="sm"
            className="px-3"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        {feature === "soap-notes" && (
          <p className="text-xs text-muted-foreground mt-2">
            Tip: Paste the complete consultation transcript for best results
          </p>
        )}
      </div>
    </div>
  );
}
