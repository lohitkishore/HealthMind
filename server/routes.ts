import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { FileProcessor } from "./services/file-processor";
import { GPTAnalyzer } from "./services/gpt-analyzer";
import { RiskDetector } from "./services/risk-detector";
import { insertAnalysisSchema } from "@shared/schema";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });
  
  // File upload and analysis endpoint
  app.post("/api/analyze", upload.fields([
    { name: 'labData', maxCount: 1 },
    { name: 'clinicalNotes', maxCount: 1 }
  ]), async (req, res) => {
    try {
      const files = req.files as { [fieldname: string]: Express.Multer.File[] };
      
      if (!files.labData && !files.clinicalNotes) {
        return res.status(400).json({ 
          error: "At least one file (lab data or clinical notes) is required" 
        });
      }
      
      let labData: any[] = [];
      let clinicalNotes: string | undefined;
      
      // Process lab data CSV
      if (files.labData && files.labData[0]) {
        const csvContent = files.labData[0].buffer.toString('utf-8');
        try {
          labData = FileProcessor.parseCSV(csvContent);
          FileProcessor.validateLabData(labData);
        } catch (error) {
          return res.status(400).json({ 
            error: `Lab data processing failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
          });
        }
      }
      
      // Process clinical notes
      if (files.clinicalNotes && files.clinicalNotes[0]) {
        const txtContent = files.clinicalNotes[0].buffer.toString('utf-8');
        try {
          clinicalNotes = FileProcessor.parseClinicalNotes(txtContent);
        } catch (error) {
          return res.status(400).json({ 
            error: `Clinical notes processing failed: ${error instanceof Error ? error.message : 'Unknown error'}` 
          });
        }
      }
      
      // If no lab data provided, create mock data for analysis
      if (labData.length === 0) {
        labData = [{
          date: new Date().toISOString().split('T')[0],
          eGFR: 85,
          creatinine: 1.0,
          hbA1c: 6.5,
          alt: 25,
        }];
      }
      
      // Run AI analysis
      const aiAnalysis = GPTAnalyzer.analyzePatientData(labData, clinicalNotes);
      
      // Calculate risk scores
      const riskScores = RiskDetector.calculateRiskScores(labData);
      
      // Generate recommendations
      const recommendations = RiskDetector.generateRecommendations(riskScores, labData);
      
      // Calculate feature importance
      const featureImportance = RiskDetector.calculateFeatureImportance(labData, riskScores);
      
      // Save analysis result
      const analysisData = {
        userId: null, // For demo purposes, no user association
        labData: labData,
        clinicalNotes: clinicalNotes || null,
        riskScores: riskScores,
        aiAnalysis: aiAnalysis,
        recommendations: recommendations,
        featureImportance: featureImportance,
      };
      
      const validatedData = insertAnalysisSchema.parse(analysisData);
      const analysisResult = await storage.createAnalysisResult(validatedData);
      
      res.json({
        id: analysisResult.id,
        riskScores: analysisResult.riskScores,
        aiAnalysis: analysisResult.aiAnalysis,
        recommendations: analysisResult.recommendations,
        featureImportance: analysisResult.featureImportance,
        labData: analysisResult.labData,
        createdAt: analysisResult.createdAt,
      });
      
    } catch (error) {
      console.error("Analysis error:", error);
      res.status(500).json({ 
        error: "Internal server error during analysis",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });
  
  // Get analysis result by ID
  app.get("/api/analysis/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const result = await storage.getAnalysisResult(id);
      
      if (!result) {
        return res.status(404).json({ error: "Analysis result not found" });
      }
      
      res.json(result);
    } catch (error) {
      console.error("Get analysis error:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
