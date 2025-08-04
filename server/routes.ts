import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import multer from "multer";
import { FileProcessor } from "./services/file-processor";
import { GPTAnalyzer } from "./services/gpt-analyzer";
import { RiskDetector } from "./services/risk-detector";
import { SampleDataGenerator } from "./services/sample-data-generator";
import { insertAnalysisSchema, insertPatientSchema } from "@shared/schema";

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
  ]), async (req: any, res) => {
    try {
      const files = req.files as { [fieldname: string]: any[] };
      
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
      
      // Get patient information for enhanced analysis
      let patientAge: number | undefined;
      let patientGeneticPredispositions: string[] = [];
      
      // Try to get patient details if patient name is provided
      const patientName = req.body.patientName;
      if (patientName && patientName !== "Anonymous Patient") {
        const patient = await storage.getPatientByName(patientName);
        if (patient) {
          patientAge = patient.age || undefined;
          patientGeneticPredispositions = Array.isArray(patient.geneticPredispositions) ? patient.geneticPredispositions : [];
        }
      }
      
      // Run AI analysis with patient demographics
      const aiAnalysis = GPTAnalyzer.analyzePatientData(labData, clinicalNotes, patientAge, patientGeneticPredispositions);
      
      // Handle patient information first
      let patientId = null;
      
      // Try to find existing patient or create new one
      if (patientName && patientName !== "Anonymous Patient") {
        let patient = await storage.getPatientByName(patientName);
        if (!patient) {
          patient = await storage.createPatient({ name: patientName });
        }
        patientId = patient.id;
      }
      
      // Calculate patient age if we have the patient
      if (patientId) {
        const patient = await storage.getPatient(patientId);
        if (patient?.dateOfBirth) {
          const today = new Date();
          const birthDate = new Date(patient.dateOfBirth);
          patientAge = today.getFullYear() - birthDate.getFullYear();
          const monthDiff = today.getMonth() - birthDate.getMonth();
          if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            patientAge--;
          }
        }
      }
      
      // Calculate risk scores with age factor
      const riskScores = RiskDetector.calculateRiskScores(labData, patientAge);
      
      // Generate recommendations
      const recommendations = RiskDetector.generateRecommendations(riskScores, labData);
      
      // Calculate feature importance
      const featureImportance = RiskDetector.calculateFeatureImportance(labData, riskScores, patientAge);
      


      // Save analysis result
      const analysisData = {
        userId: null, // For demo purposes, no user association
        patientId: patientId,
        patientName: patientName,
        labData: labData,
        labDataDate: req.body.labDataDate || null,
        clinicalNotes: clinicalNotes || null,
        clinicalNotesDate: req.body.clinicalNotesDate || null,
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

  // Generate multiple sample patients with comprehensive histories
  app.post("/api/generate-sample-patients", async (req, res) => {
    try {
      const { count = 3, generateMultipleEntries = true } = req.body;
      const generatedPatients = [];

      for (let i = 0; i < count; i++) {
        // Generate patient with multiple historical entries
        const sampleData = SampleDataGenerator.generateRealisticLabData(undefined, [2021, 2024], generateMultipleEntries);
        
        // Create or get patient
        let patient = await storage.getPatientByName(sampleData.patientName);
        if (!patient) {
          patient = await storage.createPatient({ 
            name: sampleData.patientName,
            dateOfBirth: sampleData.dateOfBirth,
            geneticPredispositions: sampleData.geneticPredispositions || [],
            gender: Math.random() > 0.5 ? "Male" : "Female"
          });
        }

        // Generate multiple historical analysis entries for this patient
        const historicalEntries = [];
        const labDataChunks = SampleDataGenerator.chunkLabDataByTimeperiod(sampleData.labData);
        
        for (let chunkIndex = 0; chunkIndex < labDataChunks.length; chunkIndex++) {
          const labChunk = labDataChunks[chunkIndex];
          const aiAnalysis = await GPTAnalyzer.analyzePatientData(labChunk, sampleData.clinicalNotes, sampleData.age, sampleData.geneticPredispositions);
          const riskScores = RiskDetector.calculateRiskScores(labChunk, sampleData.age);
          const recommendations = RiskDetector.generateRecommendations(riskScores, labChunk);
          const featureImportance = RiskDetector.calculateFeatureImportance(labChunk, riskScores, sampleData.age);

          // Calculate realistic analysis date with proper spacing between entries
          const now = new Date();
          const daysBack = (i + 1) * 15 + Math.floor(Math.random() * 10); // Space entries 15-25 days apart
          const chunkDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000));
          chunkDate.setHours(Math.floor(Math.random() * 12) + 8); // Random business hours
          chunkDate.setMinutes(Math.floor(Math.random() * 60));

          const analysisData = {
            userId: null,
            patientId: patient.id,
            patientName: sampleData.patientName,
            labData: labChunk,
            clinicalNotes: SampleDataGenerator.generateEnhancedClinicalNotes(
              sampleData.patientName,
              sampleData.age,
              Math.random() > 0.5,
              { condition: "Follow-up Assessment" },
              [`Visit ${chunkIndex + 1} assessment`],
              labChunk,
              sampleData.geneticPredispositions,
              chunkIndex + 1
            ),
            riskScores: riskScores,
            aiAnalysis: aiAnalysis,
            recommendations: recommendations,
            featureImportance: featureImportance,
            analysisDate: chunkDate,
          };

          const validatedData = insertAnalysisSchema.parse(analysisData);
          const analysisResult = await storage.createAnalysisResult(validatedData);
          historicalEntries.push(analysisResult);
        }

        generatedPatients.push({
          patient,
          historicalEntries: historicalEntries.length
        });
      }

      res.json({
        message: `Generated ${count} sample patients with comprehensive histories`,
        patients: generatedPatients.map(p => ({
          name: p.patient.name,
          id: p.patient.id,
          historicalEntries: p.historicalEntries
        }))
      });
    } catch (error) {
      console.error("Sample patients generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate sample patients",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Generate sample data endpoint with multiple entries support
  app.post("/api/generate-sample-data", async (req, res) => {
    try {
      const { patientName, yearRange, generateMultipleEntries } = req.body;
      const sampleData = SampleDataGenerator.generateRealisticLabData(patientName, yearRange, generateMultipleEntries);
      
      // Process the sample data through the full analysis pipeline
      const labData = sampleData.labData;
      const clinicalNotes = sampleData.clinicalNotes;
      
      // Run AI analysis with age and genetic predispositions
      const aiAnalysis = await GPTAnalyzer.analyzePatientData(labData, clinicalNotes, sampleData.age, sampleData.geneticPredispositions);
      
      // Calculate patient age from sample data (generated patients have ages)
      const patientAge = sampleData.age;
      
      // Calculate risk scores with age factor
      const riskScores = RiskDetector.calculateRiskScores(labData, patientAge);
      
      // Generate recommendations
      const recommendations = RiskDetector.generateRecommendations(riskScores, labData);
      
      // Calculate feature importance
      const featureImportance = RiskDetector.calculateFeatureImportance(labData, riskScores, patientAge);
      
      // Handle patient information
      let patientId = null;
      if (sampleData.patientName && sampleData.patientName !== "Anonymous Patient") {
        let patient = await storage.getPatientByName(sampleData.patientName);
        if (!patient) {
          patient = await storage.createPatient({ 
            name: sampleData.patientName,
            dateOfBirth: sampleData.dateOfBirth,
            geneticPredispositions: sampleData.geneticPredispositions || [],
            gender: Math.random() > 0.5 ? "Male" : "Female"
          });
        }
        patientId = patient.id;
      }

      // Save analysis result to database
      const analysisData = {
        userId: null, // For demo purposes, no user association
        patientId: patientId,
        patientName: sampleData.patientName,
        labData: labData,
        clinicalNotes: clinicalNotes,
        riskScores: riskScores,
        aiAnalysis: aiAnalysis,
        recommendations: recommendations,
        featureImportance: featureImportance,
        analysisDate: new Date(), // Ensure consistent Date object usage
      };
      
      const validatedData = insertAnalysisSchema.parse(analysisData);
      const analysisResult = await storage.createAnalysisResult(validatedData);
      
      res.json({
        patientName: sampleData.patientName,
        analysisResult: analysisResult
      });
    } catch (error) {
      console.error("Sample data generation error:", error);
      res.status(500).json({ 
        error: "Failed to generate sample data",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // Patient management endpoints
  app.get("/api/patients", async (req, res) => {
    try {
      const patients = await storage.getAllPatients();
      res.json(patients);
    } catch (error) {
      console.error("Error fetching patients:", error);
      res.status(500).json({ error: "Failed to fetch patients" });
    }
  });

  app.post("/api/patients", async (req, res) => {
    try {
      const { name, dateOfBirth, gender, geneticPredispositions } = req.body;
      if (!name || typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "Patient name is required" });
      }

      const patientData: any = {
        name: name.trim(),
      };

      if (dateOfBirth) {
        patientData.dateOfBirth = new Date(dateOfBirth);
      }

      if (gender) {
        patientData.gender = gender;
      }

      if (geneticPredispositions && Array.isArray(geneticPredispositions)) {
        patientData.geneticPredispositions = geneticPredispositions;
      }

      const patient = await storage.createPatient(patientData);
      res.json(patient);
    } catch (error) {
      console.error("Error creating patient:", error);
      res.status(500).json({ error: "Failed to create patient" });
    }
  });

  app.put("/api/patients/:id", async (req, res) => {
    try {
      const patientId = parseInt(req.params.id);
      if (isNaN(patientId)) {
        return res.status(400).json({ error: "Invalid patient ID" });
      }

      const { name, dateOfBirth, gender, geneticPredispositions } = req.body;
      if (!name || typeof name !== "string" || name.trim() === "") {
        return res.status(400).json({ error: "Patient name is required" });
      }

      // Check if patient exists
      const existingPatient = await storage.getPatient(patientId);
      if (!existingPatient) {
        return res.status(404).json({ error: "Patient not found" });
      }

      const patientData: any = {
        name: name.trim(),
      };

      if (dateOfBirth) {
        patientData.dateOfBirth = new Date(dateOfBirth);
      }

      if (gender) {
        patientData.gender = gender;
      }

      if (geneticPredispositions && Array.isArray(geneticPredispositions)) {
        patientData.geneticPredispositions = geneticPredispositions;
      }

      const updatedPatient = await storage.updatePatient(patientId, patientData);
      res.json(updatedPatient);
    } catch (error) {
      console.error("Error updating patient:", error);
      res.status(500).json({ error: "Failed to update patient" });
    }
  });

  app.get("/api/patients/:id/history", async (req, res) => {
    try {
      const patientId = parseInt(req.params.id);
      const history = await storage.getPatientAnalysisResults(patientId);
      res.json(history);
    } catch (error) {
      console.error("Error fetching patient history:", error);
      res.status(500).json({ error: "Failed to fetch patient history" });
    }
  });

  app.get("/api/patients/name/:name/history", async (req, res) => {
    try {
      const patientName = decodeURIComponent(req.params.name);
      const history = await storage.getPatientAnalysisHistory(patientName);
      res.json(history);
    } catch (error) {
      console.error("Error fetching patient history by name:", error);
      res.status(500).json({ error: "Failed to fetch patient history" });
    }
  });

  app.delete("/api/patients/:id", async (req, res) => {
    try {
      const patientId = parseInt(req.params.id);
      if (isNaN(patientId)) {
        return res.status(400).json({ error: "Invalid patient ID" });
      }
      
      // Check if patient exists
      const patient = await storage.getPatient(patientId);
      if (!patient) {
        return res.status(404).json({ error: "Patient not found" });
      }
      
      await storage.deletePatient(patientId);
      res.json({ message: "Patient deleted successfully" });
    } catch (error) {
      console.error("Error deleting patient:", error);
      res.status(500).json({ error: "Failed to delete patient" });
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

  // Clear all data endpoint for demo purposes
  app.delete("/api/clear-all-data", async (req, res) => {
    try {
      await storage.clearAllData();
      res.json({ message: "All data cleared successfully" });
    } catch (error) {
      console.error("Error clearing data:", error);
      res.status(500).json({ error: "Failed to clear data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
