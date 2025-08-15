import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import path from "path";
import fs from "fs";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateSOAPNote, provideClinicalAssistance, generatePrescriptionSuggestions } from "./services/openai";
import { 
  insertPatientSchema,
  insertAppointmentSchema,
  insertMessageSchema,
  insertPrescriptionSchema,
  insertDocumentSchema,
  insertClinicalNoteSchema
} from "@shared/schema";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  dest: uploadDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow common medical document formats
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    cb(null, allowedTypes.includes(file.mimetype));
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Patient routes
  app.get('/api/patients', isAuthenticated, async (req: any, res) => {
    try {
      const patients = await storage.getPatients();
      res.json(patients);
    } catch (error) {
      console.error("Error fetching patients:", error);
      res.status(500).json({ message: "Failed to fetch patients" });
    }
  });

  app.get('/api/patients/:id', isAuthenticated, async (req: any, res) => {
    try {
      const patient = await storage.getPatient(req.params.id);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      console.error("Error fetching patient:", error);
      res.status(500).json({ message: "Failed to fetch patient" });
    }
  });

  app.post('/api/patients', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertPatientSchema.parse(req.body);
      const patient = await storage.createPatient(validatedData);
      res.status(201).json(patient);
    } catch (error: any) {
      console.error("Error creating patient:", error);
      res.status(400).json({ message: error.message || "Failed to create patient" });
    }
  });

  app.patch('/api/patients/:id', isAuthenticated, async (req: any, res) => {
    try {
      const patient = await storage.updatePatient(req.params.id, req.body);
      if (!patient) {
        return res.status(404).json({ message: "Patient not found" });
      }
      res.json(patient);
    } catch (error) {
      console.error("Error updating patient:", error);
      res.status(500).json({ message: "Failed to update patient" });
    }
  });

  // Appointment routes
  app.get('/api/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appointments = await storage.getAppointmentsByDoctor(userId);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching appointments:", error);
      res.status(500).json({ message: "Failed to fetch appointments" });
    }
  });

  app.get('/api/appointments/today', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appointments = await storage.getTodaysAppointments(userId);
      res.json(appointments);
    } catch (error) {
      console.error("Error fetching today's appointments:", error);
      res.status(500).json({ message: "Failed to fetch today's appointments" });
    }
  });

  app.post('/api/appointments', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertAppointmentSchema.parse({
        ...req.body,
        doctorId: req.user.claims.sub
      });
      const appointment = await storage.createAppointment(validatedData);
      res.status(201).json(appointment);
    } catch (error: any) {
      console.error("Error creating appointment:", error);
      // Return specific conflict error or generic error
      if (error.message.includes('Scheduling conflict')) {
        res.status(409).json({ 
          message: error.message,
          type: 'SCHEDULING_CONFLICT'
        });
      } else {
        res.status(400).json({ message: error.message || "Failed to create appointment" });
      }
    }
  });

  // New endpoint to check for conflicts before booking
  app.post('/api/appointments/check-conflicts', isAuthenticated, async (req: any, res) => {
    try {
      const { appointmentDate, duration = 30 } = req.body;
      const doctorId = req.user.claims.sub;
      
      const conflicts = await storage.checkAppointmentConflicts(doctorId, new Date(appointmentDate), duration);
      
      res.json({
        hasConflicts: conflicts.length > 0,
        conflictCount: conflicts.length,
        conflicts: conflicts.map(apt => ({
          id: apt.id,
          appointmentDate: apt.appointmentDate,
          duration: apt.duration,
          type: apt.type,
          patientId: apt.patientId
        }))
      });
    } catch (error: any) {
      console.error("Error checking appointment conflicts:", error);
      res.status(500).json({ message: "Failed to check conflicts" });
    }
  });

  app.patch('/api/appointments/:id', isAuthenticated, async (req: any, res) => {
    try {
      const appointment = await storage.updateAppointment(req.params.id, req.body);
      if (!appointment) {
        return res.status(404).json({ message: "Appointment not found" });
      }
      res.json(appointment);
    } catch (error) {
      console.error("Error updating appointment:", error);
      res.status(500).json({ message: "Failed to update appointment" });
    }
  });

  // Message routes
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.get('/api/messages/unread', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getUnreadMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching unread messages:", error);
      res.status(500).json({ message: "Failed to fetch unread messages" });
    }
  });

  app.get('/api/messages/conversation/:userId', isAuthenticated, async (req: any, res) => {
    try {
      const currentUserId = req.user.claims.sub;
      const otherUserId = req.params.userId;
      const messages = await storage.getConversation(currentUserId, otherUserId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching conversation:", error);
      res.status(500).json({ message: "Failed to fetch conversation" });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        senderId: req.user.claims.sub
      });
      const message = await storage.createMessage(validatedData);
      res.status(201).json(message);
    } catch (error: any) {
      console.error("Error creating message:", error);
      res.status(400).json({ message: error.message || "Failed to create message" });
    }
  });

  app.patch('/api/messages/:id/read', isAuthenticated, async (req: any, res) => {
    try {
      await storage.markMessageAsRead(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error marking message as read:", error);
      res.status(500).json({ message: "Failed to mark message as read" });
    }
  });

  // Prescription routes
  app.get('/api/prescriptions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const prescriptions = await storage.getPrescriptionsByDoctor(userId);
      res.json(prescriptions);
    } catch (error) {
      console.error("Error fetching prescriptions:", error);
      res.status(500).json({ message: "Failed to fetch prescriptions" });
    }
  });

  app.post('/api/prescriptions', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertPrescriptionSchema.parse({
        ...req.body,
        doctorId: req.user.claims.sub
      });
      const prescription = await storage.createPrescription(validatedData);
      res.status(201).json(prescription);
    } catch (error: any) {
      console.error("Error creating prescription:", error);
      res.status(400).json({ message: error.message || "Failed to create prescription" });
    }
  });

  // Document routes
  app.get('/api/documents/patient/:patientId', isAuthenticated, async (req: any, res) => {
    try {
      const documents = await storage.getDocumentsByPatient(req.params.patientId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post('/api/documents', isAuthenticated, upload.single('file'), async (req: any, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const validatedData = insertDocumentSchema.parse({
        ...req.body,
        fileName: req.file.originalname,
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        uploadedById: req.user.claims.sub
      });

      const document = await storage.createDocument(validatedData);
      res.status(201).json(document);
    } catch (error: any) {
      console.error("Error uploading document:", error);
      res.status(400).json({ message: error.message || "Failed to upload document" });
    }
  });

  app.delete('/api/documents/:id', isAuthenticated, async (req: any, res) => {
    try {
      await storage.deleteDocument(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  // Clinical notes routes
  app.get('/api/clinical-notes/appointment/:appointmentId', isAuthenticated, async (req: any, res) => {
    try {
      const note = await storage.getClinicalNoteByAppointment(req.params.appointmentId);
      res.json(note);
    } catch (error) {
      console.error("Error fetching clinical note:", error);
      res.status(500).json({ message: "Failed to fetch clinical note" });
    }
  });

  app.post('/api/clinical-notes/generate', isAuthenticated, async (req: any, res) => {
    try {
      const { transcript, appointmentId, patientHistory } = req.body;
      
      if (!transcript || !appointmentId) {
        return res.status(400).json({ message: "Transcript and appointment ID are required" });
      }

      const soapNote = await generateSOAPNote(transcript, patientHistory);
      
      const noteData = insertClinicalNoteSchema.parse({
        appointmentId,
        doctorId: req.user.claims.sub,
        subjective: soapNote.subjective,
        objective: soapNote.objective,
        assessment: soapNote.assessment,
        plan: soapNote.plan,
        transcript,
        aiGenerated: true
      });

      const note = await storage.createClinicalNote(noteData);
      res.status(201).json(note);
    } catch (error: any) {
      console.error("Error generating clinical note:", error);
      res.status(500).json({ message: error.message || "Failed to generate clinical note" });
    }
  });

  app.post('/api/clinical-notes', isAuthenticated, async (req: any, res) => {
    try {
      const validatedData = insertClinicalNoteSchema.parse({
        ...req.body,
        doctorId: req.user.claims.sub
      });
      const note = await storage.createClinicalNote(validatedData);
      res.status(201).json(note);
    } catch (error: any) {
      console.error("Error creating clinical note:", error);
      res.status(400).json({ message: error.message || "Failed to create clinical note" });
    }
  });

  app.patch('/api/clinical-notes/:id', isAuthenticated, async (req: any, res) => {
    try {
      const note = await storage.updateClinicalNote(req.params.id, req.body);
      if (!note) {
        return res.status(404).json({ message: "Clinical note not found" });
      }
      res.json(note);
    } catch (error) {
      console.error("Error updating clinical note:", error);
      res.status(500).json({ message: "Failed to update clinical note" });
    }
  });

  // AI Assistant routes
  app.post('/api/ai/clinical-assistance', isAuthenticated, async (req: any, res) => {
    try {
      const { query, context } = req.body;
      
      if (!query) {
        return res.status(400).json({ message: "Query is required" });
      }

      const response = await provideClinicalAssistance(query, context);
      res.json({ response });
    } catch (error: any) {
      console.error("Error providing clinical assistance:", error);
      res.status(500).json({ message: error.message || "Failed to provide clinical assistance" });
    }
  });

  app.post('/api/ai/prescription-suggestions', isAuthenticated, async (req: any, res) => {
    try {
      const { symptoms, patientAge, allergies } = req.body;
      
      if (!symptoms || !patientAge) {
        return res.status(400).json({ message: "Symptoms and patient age are required" });
      }

      const suggestions = await generatePrescriptionSuggestions(symptoms, patientAge, allergies);
      res.json({ suggestions });
    } catch (error: any) {
      console.error("Error generating prescription suggestions:", error);
      res.status(500).json({ message: error.message || "Failed to generate prescription suggestions" });
    }
  });

  // Dashboard stats
  app.get('/api/dashboard/stats', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const totalPatients = (await storage.getPatients()).length;
      const todayAppointments = (await storage.getTodaysAppointments(userId)).length;
      const unreadMessages = (await storage.getUnreadMessages(userId)).length;
      const pendingPrescriptions = (await storage.getPrescriptionsByDoctor(userId))
        .filter(p => p.status === 'active').length;

      res.json({
        totalPatients,
        todayAppointments,
        unreadMessages,
        pendingPrescriptions
      });
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
