import { type User, type InsertUser, type AnalysisResult, type InsertAnalysis } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  getAnalysisResult(id: string): Promise<AnalysisResult | undefined>;
  getAnalysisResultsByUser(userId: string): Promise<AnalysisResult[]>;
  createAnalysisResult(analysis: InsertAnalysis): Promise<AnalysisResult>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private analysisResults: Map<string, AnalysisResult>;

  constructor() {
    this.users = new Map();
    this.analysisResults = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getAnalysisResult(id: string): Promise<AnalysisResult | undefined> {
    return this.analysisResults.get(id);
  }

  async getAnalysisResultsByUser(userId: string): Promise<AnalysisResult[]> {
    return Array.from(this.analysisResults.values()).filter(
      (result) => result.userId === userId,
    );
  }

  async createAnalysisResult(insertAnalysis: InsertAnalysis): Promise<AnalysisResult> {
    const id = randomUUID();
    const analysisResult: AnalysisResult = {
      id,
      userId: insertAnalysis.userId,
      labData: insertAnalysis.labData,
      clinicalNotes: insertAnalysis.clinicalNotes,
      riskScores: insertAnalysis.riskScores,
      aiAnalysis: insertAnalysis.aiAnalysis,
      recommendations: insertAnalysis.recommendations,
      featureImportance: insertAnalysis.featureImportance,
      createdAt: new Date(),
    };
    this.analysisResults.set(id, analysisResult);
    return analysisResult;
  }
}

export const storage = new MemStorage();
