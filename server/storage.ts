import { eq, desc } from "drizzle-orm";
import { db } from "./db";
import {
  users,
  patients,
  analysisResults,
  type User,
  type InsertUser,
  type Patient,
  type InsertPatient,
  type AnalysisResult,
  type InsertAnalysis,
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Patient operations
  createPatient(patient: InsertPatient): Promise<Patient>;
  getPatient(id: number): Promise<Patient | undefined>;
  getPatientByName(name: string): Promise<Patient | undefined>;
  getAllPatients(): Promise<Patient[]>;
  updatePatient(id: number, patient: Partial<InsertPatient>): Promise<Patient>;
  deletePatient(id: number): Promise<void>;
  
  // Analysis operations
  getAnalysisResult(id: string): Promise<AnalysisResult | undefined>;
  getAnalysisResultsByUser(userId: string): Promise<AnalysisResult[]>;
  getPatientAnalysisResults(patientId: number): Promise<AnalysisResult[]>;
  getPatientAnalysisHistory(patientName: string): Promise<AnalysisResult[]>;
  createAnalysisResult(analysis: InsertAnalysis): Promise<AnalysisResult>;
  
  // Admin operations
  clearAllData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  // Patient operations
  async createPatient(patient: InsertPatient): Promise<Patient> {
    const [newPatient] = await db
      .insert(patients)
      .values({
        ...patient,
        geneticPredispositions: patient.geneticPredispositions || [],
      })
      .returning();
    return newPatient;
  }

  async getPatient(id: number): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.id, id));
    return patient || undefined;
  }

  async getPatientByName(name: string): Promise<Patient | undefined> {
    const [patient] = await db.select().from(patients).where(eq(patients.name, name));
    return patient || undefined;
  }

  async getAllPatients(): Promise<Patient[]> {
    return await db.select().from(patients).orderBy(patients.name);
  }

  async updatePatient(id: number, patientData: Partial<InsertPatient>): Promise<Patient> {
    const [updatedPatient] = await db
      .update(patients)
      .set({
        ...patientData,
        updatedAt: new Date(),
      })
      .where(eq(patients.id, id))
      .returning();
    return updatedPatient;
  }

  async deletePatient(id: number): Promise<void> {
    // First delete all analysis results associated with this patient
    await db.delete(analysisResults).where(eq(analysisResults.patientId, id));
    // Then delete the patient
    await db.delete(patients).where(eq(patients.id, id));
  }

  // Analysis operations
  async getAnalysisResult(id: string): Promise<AnalysisResult | undefined> {
    const [result] = await db.select().from(analysisResults).where(eq(analysisResults.id, id));
    return result || undefined;
  }

  async getAnalysisResultsByUser(userId: string): Promise<AnalysisResult[]> {
    return await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.userId, userId))
      .orderBy(desc(analysisResults.createdAt));
  }

  async getPatientAnalysisResults(patientId: number): Promise<AnalysisResult[]> {
    return await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.patientId, patientId))
      .orderBy(desc(analysisResults.analysisDate));
  }

  async getPatientAnalysisHistory(patientName: string): Promise<AnalysisResult[]> {
    return await db
      .select()
      .from(analysisResults)
      .where(eq(analysisResults.patientName, patientName))
      .orderBy(desc(analysisResults.analysisDate));
  }

  async createAnalysisResult(insertAnalysis: InsertAnalysis): Promise<AnalysisResult> {
    const [result] = await db
      .insert(analysisResults)
      .values(insertAnalysis)
      .returning();
    return result;
  }

  // Admin operations
  async clearAllData(): Promise<void> {
    // Clear all analysis results first (due to foreign key constraints)
    await db.delete(analysisResults);
    // Clear all patients
    await db.delete(patients);
    // Note: We don't clear users as they may be needed for authentication
  }
}

export const storage = new DatabaseStorage();
