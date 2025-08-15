import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Patient, type User } from "@shared/schema";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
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
import { Send, Paperclip, Smile } from "lucide-react";

const messageSchema = z.object({
  recipientId: z.string().min(1, "Recipient is required"),
  subject: z.string().min(1, "Subject is required"),
  content: z.string().min(1, "Message content is required"),
  priority: z.enum(["low", "normal", "high", "urgent"]).default("normal"),
});

type MessageFormData = z.infer<typeof messageSchema>;

interface MessageComposerProps {
  recipientId?: string;
  replyToId?: string;
  onSent?: () => void;
}

export default function MessageComposer({ recipientId, replyToId, onSent }: MessageComposerProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [] } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const { data: users = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  const form = useForm<MessageFormData>({
    resolver: zodResolver(messageSchema),
    defaultValues: {
      recipientId: recipientId || "",
      priority: "normal",
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: MessageFormData) => {
      return await apiRequest("/api/messages", "POST", {
        ...data,
        replyToId,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Message sent successfully!",
      });
      form.reset();
      setIsExpanded(false);
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messages/unread"] });
      onSent?.();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: MessageFormData) => {
    mutation.mutate(data);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "text-red-600";
      case "high": return "text-orange-600";
      case "normal": return "text-blue-600";
      case "low": return "text-gray-600";
      default: return "text-blue-600";
    }
  };

  return (
    <div className="border rounded-lg p-4 bg-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium text-foreground">
          {replyToId ? "Reply to Message" : "Compose New Message"}
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
        >
          {isExpanded ? "Collapse" : "Expand"}
        </Button>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className={`grid gap-4 ${isExpanded ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
            <FormField
              control={form.control}
              name="recipientId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>To</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select recipient" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="" disabled>Choose recipient...</SelectItem>
                      {patients.length > 0 && (
                        <>
                          <SelectItem value="patients" disabled className="font-medium">
                            Patients
                          </SelectItem>
                          {patients.map((patient) => (
                            <SelectItem key={patient.id} value={patient.userId}>
                              {patient.userId} (Patient ID: {patient.id})
                            </SelectItem>
                          ))}
                        </>
                      )}
                      {users.length > 0 && (
                        <>
                          <SelectItem value="staff" disabled className="font-medium">
                            Staff & Colleagues
                          </SelectItem>
                          {users.filter(u => u.role !== 'patient').map((user) => (
                            <SelectItem key={user.id} value={user.id}>
                              {user.firstName} {user.lastName} ({user.role})
                            </SelectItem>
                          ))}
                        </>
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Priority</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Set priority" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="low">
                        <span className="flex items-center">
                          <span className="w-2 h-2 rounded-full bg-gray-500 mr-2"></span>
                          Low Priority
                        </span>
                      </SelectItem>
                      <SelectItem value="normal">
                        <span className="flex items-center">
                          <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                          Normal Priority
                        </span>
                      </SelectItem>
                      <SelectItem value="high">
                        <span className="flex items-center">
                          <span className="w-2 h-2 rounded-full bg-orange-500 mr-2"></span>
                          High Priority
                        </span>
                      </SelectItem>
                      <SelectItem value="urgent">
                        <span className="flex items-center">
                          <span className="w-2 h-2 rounded-full bg-red-500 mr-2"></span>
                          Urgent
                        </span>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="subject"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Subject</FormLabel>
                <FormControl>
                  <Input placeholder="Enter message subject..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Message</FormLabel>
                <FormControl>
                  <Textarea 
                    placeholder="Type your message here..."
                    className={`min-h-[120px] ${isExpanded ? 'min-h-[200px]' : ''}`}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          {isExpanded && (
            <div className="flex items-center space-x-2 text-muted-foreground">
              <Button type="button" variant="ghost" size="sm">
                <Paperclip className="h-4 w-4 mr-1" />
                Attach File
              </Button>
              <Button type="button" variant="ghost" size="sm">
                <Smile className="h-4 w-4 mr-1" />
                Add Emoji
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Priority: <span className={getPriorityColor(form.watch("priority"))}>
                {form.watch("priority")}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                type="button" 
                variant="outline"
                onClick={() => form.reset()}
                disabled={mutation.isPending}
              >
                Clear
              </Button>
              <Button type="submit" disabled={mutation.isPending}>
                <Send className="h-4 w-4 mr-2" />
                {mutation.isPending ? "Sending..." : "Send Message"}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}