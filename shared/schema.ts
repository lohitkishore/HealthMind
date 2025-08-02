import { sql } from "drizzle-orm";
import { pgTable, text, varchar, jsonb, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const analysisResults = pgTable("analysis_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  labData: jsonb("lab_data"),
  clinicalNotes: text("clinical_notes"),
  riskScores: jsonb("risk_scores").notNull(),
  aiAnalysis: jsonb("ai_analysis").notNull(),
  recommendations: jsonb("recommendations").notNull(),
  featureImportance: jsonb("feature_importance").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertAnalysisSchema = createInsertSchema(analysisResults).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type AnalysisResult = typeof analysisResults.$inferSelect;
export type InsertAnalysis = z.infer<typeof insertAnalysisSchema>;

// Risk assessment types
export const RiskLevel = z.enum(["LOW", "MODERATE", "HIGH"]);
export type RiskLevel = z.infer<typeof RiskLevel>;

export const RiskScores = z.object({
  ckd: RiskLevel,
  ckd_score: z.number().min(0).max(1),
  diabetes: RiskLevel,
  diabetes_score: z.number().min(0).max(1),
  liver: RiskLevel,
  liver_score: z.number().min(0).max(1),
});

export const AIAnalysis = z.object({
  symptoms: z.array(z.string()),
  reasoning: z.string(),
  keyFindings: z.array(z.string()),
});

export const Recommendation = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  priority: z.enum(["1", "2", "3"]),
  urgency: z.enum(["URGENT", "MODERATE", "LOW"]),
  icon: z.string(),
});

export const FeatureImportance = z.object({
  feature: z.string(),
  importance: z.number().min(0).max(1),
});

export type RiskScores = z.infer<typeof RiskScores>;
export type AIAnalysis = z.infer<typeof AIAnalysis>;
export type Recommendation = z.infer<typeof Recommendation>;
export type FeatureImportance = z.infer<typeof FeatureImportance>;

// Lab data interface for processing
export interface LabData {
  date: string;
  eGFR?: number;
  creatinine?: number;
  hbA1c?: number;
  alt?: number;
  proteinuria?: string;
  bloodPressure?: string;
  [key: string]: any;
}
