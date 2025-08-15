import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Download, Mail, FileText, Printer } from "lucide-react";
import { format } from "date-fns";

interface PrescriptionData {
  id: string;
  patientId: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions?: string;
  status: string;
  createdAt: Date;
  doctorId: string;
}

interface PrescriptionPDFProps {
  prescription: PrescriptionData;
  patientName?: string;
  doctorName?: string;
}

export default function PrescriptionPDF({ prescription, patientName = "Patient", doctorName = "Doctor" }: PrescriptionPDFProps) {
  const [emailOpen, setEmailOpen] = useState(false);
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  // Generate PDF content
  const generatePDFContent = () => {
    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Prescription - ${prescription.id}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
            .header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #0066cc; padding-bottom: 20px; }
            .logo { font-size: 28px; font-weight: bold; color: #0066cc; margin-bottom: 10px; }
            .clinic-info { font-size: 14px; color: #666; }
            .rx-symbol { font-size: 48px; color: #0066cc; float: left; margin-right: 20px; margin-top: -10px; }
            .prescription-header { overflow: hidden; margin-bottom: 30px; }
            .prescription-title { font-size: 24px; font-weight: bold; margin-bottom: 5px; }
            .prescription-info { display: flex; justify-content: space-between; margin-bottom: 30px; }
            .info-section { flex: 1; }
            .info-label { font-weight: bold; color: #0066cc; }
            .medication-section { background: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 30px; }
            .medication-name { font-size: 22px; font-weight: bold; margin-bottom: 15px; color: #0066cc; }
            .medication-details { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; }
            .detail-item { margin-bottom: 10px; }
            .detail-label { font-weight: bold; color: #333; }
            .instructions { margin-top: 20px; padding: 15px; background: white; border-left: 4px solid #0066cc; }
            .footer { margin-top: 50px; padding-top: 20px; border-top: 1px solid #ddd; }
            .signature-section { margin-top: 40px; }
            .signature-line { border-top: 1px solid #333; width: 300px; margin-top: 40px; }
            .disclaimer { font-size: 12px; color: #666; margin-top: 30px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">🏥 MedAgent Pro</div>
            <div class="clinic-info">
              Modern Healthcare Management System<br>
              Digital Prescription Service
            </div>
          </div>

          <div class="prescription-header">
            <div class="rx-symbol">℞</div>
            <div>
              <div class="prescription-title">Medical Prescription</div>
              <div style="font-size: 14px; color: #666;">Prescription ID: ${prescription.id}</div>
            </div>
          </div>

          <div class="prescription-info">
            <div class="info-section">
              <div><span class="info-label">Patient:</span> ${patientName}</div>
              <div><span class="info-label">Patient ID:</span> ${prescription.patientId}</div>
              <div><span class="info-label">Date:</span> ${format(new Date(prescription.createdAt), 'MMMM d, yyyy')}</div>
            </div>
            <div class="info-section">
              <div><span class="info-label">Prescribing Doctor:</span> ${doctorName}</div>
              <div><span class="info-label">Doctor ID:</span> ${prescription.doctorId}</div>
              <div><span class="info-label">Status:</span> ${prescription.status.toUpperCase()}</div>
            </div>
          </div>

          <div class="medication-section">
            <div class="medication-name">${prescription.medicationName}</div>
            
            <div class="medication-details">
              <div class="detail-item">
                <div class="detail-label">Dosage</div>
                <div>${prescription.dosage}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Frequency</div>
                <div>${prescription.frequency}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Duration</div>
                <div>${prescription.duration}</div>
              </div>
              <div class="detail-item">
                <div class="detail-label">Status</div>
                <div>${prescription.status}</div>
              </div>
            </div>

            ${prescription.instructions ? `
            <div class="instructions">
              <div class="detail-label">Special Instructions:</div>
              <div>${prescription.instructions}</div>
            </div>` : ''}
          </div>

          <div class="footer">
            <div class="signature-section">
              <p><strong>Prescribing Physician:</strong></p>
              <div class="signature-line"></div>
              <p>${doctorName}<br>Digital Signature</p>
            </div>

            <div class="disclaimer">
              <p><strong>Important Notes:</strong></p>
              <ul>
                <li>This is a valid digital prescription generated by MedAgent Pro</li>
                <li>Please follow the medication instructions carefully</li>
                <li>Contact your healthcare provider if you experience any adverse reactions</li>
                <li>Do not exceed the prescribed dosage</li>
                <li>Store medications as directed</li>
              </ul>
              
              <p style="margin-top: 20px; font-size: 11px;">
                Generated on ${format(new Date(), 'MMMM d, yyyy \'at\' h:mm a')} | 
                Prescription ID: ${prescription.id} | 
                MedAgent Pro Healthcare Management System
              </p>
            </div>
          </div>
        </body>
      </html>
    `;
  };

  const downloadPDF = () => {
    const content = generatePDFContent();
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `prescription-${prescription.id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    toast({
      title: "Success",
      description: "Prescription downloaded successfully!",
    });
  };

  const printPrescription = () => {
    const content = generatePDFContent();
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(content);
      printWindow.document.close();
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    }
  };

  const emailMutation = useMutation({
    mutationFn: async (emailAddress: string) => {
      return await apiRequest("/api/prescriptions/email", "POST", {
        prescriptionId: prescription.id,
        email: emailAddress,
        content: generatePDFContent(),
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Prescription sent via email successfully!",
      });
      setEmailOpen(false);
      setEmail("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send email",
        variant: "destructive",
      });
    },
  });

  const handleSendEmail = () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }
    emailMutation.mutate(email);
  };

  return (
    <div className="flex items-center space-x-2">
      <Button variant="outline" size="sm" onClick={downloadPDF}>
        <Download className="h-4 w-4 mr-1" />
        PDF
      </Button>
      
      <Button variant="outline" size="sm" onClick={printPrescription}>
        <Printer className="h-4 w-4 mr-1" />
        Print
      </Button>

      <Dialog open={emailOpen} onOpenChange={setEmailOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm">
            <Mail className="h-4 w-4 mr-1" />
            Email
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center">
              <Mail className="h-5 w-5 mr-2" />
              Email Prescription
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="email">Recipient Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="patient@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            
            <div className="bg-muted p-3 rounded-lg">
              <div className="flex items-center mb-2">
                <FileText className="h-4 w-4 mr-2" />
                <span className="font-medium">Prescription Preview</span>
              </div>
              <div className="text-sm text-muted-foreground">
                <div><strong>Medication:</strong> {prescription.medicationName}</div>
                <div><strong>Patient:</strong> {patientName}</div>
                <div><strong>Dosage:</strong> {prescription.dosage}</div>
              </div>
            </div>

            <div className="flex justify-end space-x-3">
              <Button variant="outline" onClick={() => setEmailOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSendEmail} disabled={emailMutation.isPending}>
                {emailMutation.isPending ? "Sending..." : "Send Email"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}