import {
  users,
  patients,
  appointments,
  messages,
  prescriptions,
  documents,
  clinicalNotes,
  type User,
  type UpsertUser,
  type Patient,
  type InsertPatient,
  type Appointment,
  type InsertAppointment,
  type Message,
  type InsertMessage,
  type Prescription,
  type InsertPrescription,
  type Document,
  type InsertDocument,
  type ClinicalNote,
  type InsertClinicalNote,
} from "@shared/schema";
import { randomUUID } from "crypto";

// Interface for storage operations
export interface IStorage {
  // User operations (mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Patient operations
  getPatients(): Promise<Patient[]>;
  getPatient(id: string): Promise<Patient | undefined>;
  getPatientByUserId(userId: string): Promise<Patient | undefined>;
  createPatient(patient: InsertPatient): Promise<Patient>;
  updatePatient(id: string, patient: Partial<InsertPatient>): Promise<Patient | undefined>;
  
  // Appointment operations
  getAppointments(): Promise<Appointment[]>;
  getAppointmentsByDoctor(doctorId: string): Promise<Appointment[]>;
  getAppointmentsByPatient(patientId: string): Promise<Appointment[]>;
  getTodaysAppointments(doctorId: string): Promise<Appointment[]>;
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined>;
  
  // Message operations
  getMessages(userId: string): Promise<Message[]>;
  getConversation(userId1: string, userId2: string): Promise<Message[]>;
  getUnreadMessages(userId: string): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(id: string): Promise<void>;
  
  // Prescription operations
  getPrescriptions(): Promise<Prescription[]>;
  getPrescriptionsByPatient(patientId: string): Promise<Prescription[]>;
  getPrescriptionsByDoctor(doctorId: string): Promise<Prescription[]>;
  createPrescription(prescription: InsertPrescription): Promise<Prescription>;
  updatePrescription(id: string, prescription: Partial<InsertPrescription>): Promise<Prescription | undefined>;
  
  // Document operations
  getDocuments(): Promise<Document[]>;
  getDocumentsByPatient(patientId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  deleteDocument(id: string): Promise<void>;
  
  // Clinical note operations
  getClinicalNoteByAppointment(appointmentId: string): Promise<ClinicalNote | undefined>;
  createClinicalNote(note: InsertClinicalNote): Promise<ClinicalNote>;
  updateClinicalNote(id: string, note: Partial<InsertClinicalNote>): Promise<ClinicalNote | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private patients: Map<string, Patient> = new Map();
  private appointments: Map<string, Appointment> = new Map();
  private messages: Map<string, Message> = new Map();
  private prescriptions: Map<string, Prescription> = new Map();
  private documents: Map<string, Document> = new Map();
  private clinicalNotes: Map<string, ClinicalNote> = new Map();

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const existingUser = this.users.get(userData.id!);
    const user: User = {
      ...userData,
      id: userData.id || randomUUID(),
      createdAt: existingUser?.createdAt || new Date(),
      updatedAt: new Date(),
    } as User;
    this.users.set(user.id, user);
    return user;
  }

  // Patient operations
  async getPatients(): Promise<Patient[]> {
    return Array.from(this.patients.values());
  }

  async getPatient(id: string): Promise<Patient | undefined> {
    return this.patients.get(id);
  }

  async getPatientByUserId(userId: string): Promise<Patient | undefined> {
    return Array.from(this.patients.values()).find(p => p.userId === userId);
  }

  async createPatient(patientData: InsertPatient): Promise<Patient> {
    const id = randomUUID();
    const patient: Patient = {
      ...patientData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Patient;
    this.patients.set(id, patient);
    return patient;
  }

  async updatePatient(id: string, patientData: Partial<InsertPatient>): Promise<Patient | undefined> {
    const existing = this.patients.get(id);
    if (!existing) return undefined;
    
    const updated: Patient = {
      ...existing,
      ...patientData,
      updatedAt: new Date(),
    };
    this.patients.set(id, updated);
    return updated;
  }

  // Appointment operations
  async getAppointments(): Promise<Appointment[]> {
    return Array.from(this.appointments.values());
  }

  async getAppointmentsByDoctor(doctorId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(a => a.doctorId === doctorId);
  }

  async getAppointmentsByPatient(patientId: string): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(a => a.patientId === patientId);
  }

  async getTodaysAppointments(doctorId: string): Promise<Appointment[]> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    return Array.from(this.appointments.values()).filter(a => 
      a.doctorId === doctorId && 
      a.appointmentDate >= today && 
      a.appointmentDate < tomorrow
    );
  }

  async createAppointment(appointmentData: InsertAppointment): Promise<Appointment> {
    // Check for scheduling conflicts before creating appointment
    const conflictingAppointments = await this.checkAppointmentConflicts(
      appointmentData.doctorId,
      appointmentData.appointmentDate,
      appointmentData.duration || 30
    );

    if (conflictingAppointments.length > 0) {
      throw new Error(
        `Scheduling conflict detected. Doctor already has ${conflictingAppointments.length} appointment(s) at this time.`
      );
    }

    const id = randomUUID();
    const appointment: Appointment = {
      ...appointmentData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Appointment;
    this.appointments.set(id, appointment);
    return appointment;
  }

  // New method to check for appointment conflicts
  async checkAppointmentConflicts(
    doctorId: string, 
    appointmentDate: Date, 
    duration: number
  ): Promise<Appointment[]> {
    const appointmentStart = new Date(appointmentDate);
    const appointmentEnd = new Date(appointmentStart.getTime() + (duration * 60 * 1000));

    return Array.from(this.appointments.values()).filter(existing => {
      if (existing.doctorId !== doctorId) return false;
      if (existing.status === 'cancelled') return false;

      const existingStart = new Date(existing.appointmentDate);
      const existingEnd = new Date(existingStart.getTime() + ((existing.duration || 30) * 60 * 1000));

      // Check for time overlap
      return (appointmentStart < existingEnd && appointmentEnd > existingStart);
    });
  }

  async updateAppointment(id: string, appointmentData: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const existing = this.appointments.get(id);
    if (!existing) return undefined;
    
    const updated: Appointment = {
      ...existing,
      ...appointmentData,
      updatedAt: new Date(),
    };
    this.appointments.set(id, updated);
    return updated;
  }

  // Message operations
  async getMessages(userId: string): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(m => 
      m.senderId === userId || m.recipientId === userId
    ).sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime());
  }

  async getConversation(userId1: string, userId2: string): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(m =>
      (m.senderId === userId1 && m.recipientId === userId2) ||
      (m.senderId === userId2 && m.recipientId === userId1)
    ).sort((a, b) => a.createdAt!.getTime() - b.createdAt!.getTime());
  }

  async getUnreadMessages(userId: string): Promise<Message[]> {
    return Array.from(this.messages.values()).filter(m =>
      m.recipientId === userId && !m.isRead
    );
  }

  async createMessage(messageData: InsertMessage): Promise<Message> {
    const id = randomUUID();
    const message: Message = {
      ...messageData,
      id,
      createdAt: new Date(),
    } as Message;
    this.messages.set(id, message);
    return message;
  }

  async markMessageAsRead(id: string): Promise<void> {
    const message = this.messages.get(id);
    if (message) {
      message.isRead = true;
      this.messages.set(id, message);
    }
  }

  // Prescription operations
  async getPrescriptions(): Promise<Prescription[]> {
    return Array.from(this.prescriptions.values());
  }

  async getPrescriptionsByPatient(patientId: string): Promise<Prescription[]> {
    return Array.from(this.prescriptions.values()).filter(p => p.patientId === patientId);
  }

  async getPrescriptionsByDoctor(doctorId: string): Promise<Prescription[]> {
    return Array.from(this.prescriptions.values()).filter(p => p.doctorId === doctorId);
  }

  async createPrescription(prescriptionData: InsertPrescription): Promise<Prescription> {
    const id = randomUUID();
    const prescription: Prescription = {
      ...prescriptionData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Prescription;
    this.prescriptions.set(id, prescription);
    return prescription;
  }

  async updatePrescription(id: string, prescriptionData: Partial<InsertPrescription>): Promise<Prescription | undefined> {
    const existing = this.prescriptions.get(id);
    if (!existing) return undefined;
    
    const updated: Prescription = {
      ...existing,
      ...prescriptionData,
      updatedAt: new Date(),
    };
    this.prescriptions.set(id, updated);
    return updated;
  }

  // Document operations
  async getDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values());
  }

  async getDocumentsByPatient(patientId: string): Promise<Document[]> {
    return Array.from(this.documents.values()).filter(d => d.patientId === patientId);
  }

  async createDocument(documentData: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...documentData,
      id,
      createdAt: new Date(),
    } as Document;
    this.documents.set(id, document);
    return document;
  }

  async deleteDocument(id: string): Promise<void> {
    this.documents.delete(id);
  }

  // Clinical note operations
  async getClinicalNoteByAppointment(appointmentId: string): Promise<ClinicalNote | undefined> {
    return Array.from(this.clinicalNotes.values()).find(n => n.appointmentId === appointmentId);
  }

  async createClinicalNote(noteData: InsertClinicalNote): Promise<ClinicalNote> {
    const id = randomUUID();
    const note: ClinicalNote = {
      ...noteData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    } as ClinicalNote;
    this.clinicalNotes.set(id, note);
    return note;
  }

  async updateClinicalNote(id: string, noteData: Partial<InsertClinicalNote>): Promise<ClinicalNote | undefined> {
    const existing = this.clinicalNotes.get(id);
    if (!existing) return undefined;
    
    const updated: ClinicalNote = {
      ...existing,
      ...noteData,
      updatedAt: new Date(),
    };
    this.clinicalNotes.set(id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
