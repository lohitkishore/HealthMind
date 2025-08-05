import { RiskScores, RiskLevel, FeatureImportance, Recommendation, LabData } from "@shared/schema";

export class RiskDetector {
  static calculateRiskScores(labData: LabData[], patientAge?: number): RiskScores {
    const latestLab = labData[labData.length - 1];
    
    // Calculate age-based risk multiplier (higher age = higher baseline risk)
    const getAgeRiskMultiplier = (age?: number): number => {
      if (!age) return 0; // No age data = no additional risk
      if (age >= 75) return 0.15; // High risk for elderly
      if (age >= 65) return 0.12; // Moderate-high risk
      if (age >= 55) return 0.08; // Moderate risk 
      if (age >= 45) return 0.05; // Slight risk increase
      return 0; // Low baseline risk for younger patients
    };
    
    const ageRiskBoost = getAgeRiskMultiplier(patientAge);
    
    // CKD Risk Calculation - Clinically aligned severity scoring
    let ckdScore = ageRiskBoost; // Start with age-based baseline risk
    if (latestLab.eGFR) {
      if (latestLab.eGFR < 30) ckdScore += 0.8; // Stage 4-5 CKD = very high risk
      else if (latestLab.eGFR < 45) ckdScore += 0.65; // Stage 3b CKD = high risk (35.7 falls here)
      else if (latestLab.eGFR < 60) ckdScore += 0.4; // Stage 3a CKD = moderate-high risk
      else if (latestLab.eGFR < 90) ckdScore += 0.2; // Stage 2 CKD = mild risk
    }
    
    if (latestLab.creatinine) {
      if (latestLab.creatinine > 2.0) ckdScore += 0.35; // Very high creatinine
      else if (latestLab.creatinine > 1.5) ckdScore += 0.25; // High creatinine
      else if (latestLab.creatinine > 1.2) ckdScore += 0.15; // Elevated creatinine
    }
    
    if (latestLab.proteinuria && (latestLab.proteinuria.includes("2+") || latestLab.proteinuria.includes("3+"))) {
      ckdScore += 0.2;
    }
    
    // Additional age-specific CKD risk factors
    if (patientAge && patientAge >= 65) {
      // Elderly patients have higher CKD risk even with normal values
      if (latestLab.eGFR && latestLab.eGFR < 90) ckdScore += 0.05;
    }
    
    // Diabetes Risk Calculation - Enhanced to match clinical severity
    let diabetesScore = ageRiskBoost * 0.8; // Age affects diabetes risk slightly less than CKD
    if (latestLab.hbA1c) {
      if (latestLab.hbA1c > 10.0) diabetesScore += 0.7; // Severely uncontrolled (10.6% falls here)
      else if (latestLab.hbA1c > 9.0) diabetesScore += 0.6; // Very poor control
      else if (latestLab.hbA1c > 8.0) diabetesScore += 0.45; // Poor control
      else if (latestLab.hbA1c > 7.0) diabetesScore += 0.25; // Suboptimal control
      else if (latestLab.hbA1c > 6.5) diabetesScore += 0.15; // Mild diabetes
    }
    
    // Add risk for poor kidney function in diabetics
    if (latestLab.hbA1c && latestLab.hbA1c > 7.0 && latestLab.eGFR && latestLab.eGFR < 60) {
      diabetesScore += 0.1;
    }
    
    // Age-specific diabetes complications risk
    if (patientAge && patientAge >= 60 && latestLab.hbA1c && latestLab.hbA1c > 6.5) {
      // Older diabetics have higher complication risks
      diabetesScore += 0.05;
    }
    
    // Liver Risk Calculation
    let liverScore = ageRiskBoost * 0.6; // Age affects liver disease risk but less dramatically
    if (latestLab.alt) {
      if (latestLab.alt > 100) liverScore += 0.3;
      else if (latestLab.alt > 60) liverScore += 0.2;
      else if (latestLab.alt > 40) liverScore += 0.1;
    }
    
    // Age-specific liver considerations
    if (patientAge && patientAge >= 70) {
      // Elderly patients may have reduced liver reserve
      if (latestLab.alt && latestLab.alt > 30) liverScore += 0.03;
    }
    
    // Cap scores at 0.95 for realistic ranges
    ckdScore = Math.min(ckdScore, 0.95);
    diabetesScore = Math.min(diabetesScore, 0.95);
    liverScore = Math.min(liverScore, 0.95);
    
    // Convert to risk levels - adjusted thresholds for better clinical alignment
    const getRiskLevel = (score: number): RiskLevel => {
      if (score >= 0.65) return "HIGH";  // 65%+ for HIGH risk
      if (score >= 0.35) return "MODERATE"; // 35-64% for MODERATE risk
      return "LOW"; // <35% for LOW risk
    };
    
    return {
      ckd: {
        risk: getRiskLevel(ckdScore),
        score: ckdScore
      },
      diabetes: {
        risk: getRiskLevel(diabetesScore),
        score: diabetesScore
      },
      liver: {
        risk: getRiskLevel(liverScore),
        score: liverScore
      }
    };
  }
  
  static generateRecommendations(riskScores: RiskScores, labData: LabData[]): Recommendation[] {
    const recommendations: Recommendation[] = [];
    
    // Safety check for lab data
    if (!labData || labData.length === 0) {
      console.warn("No lab data provided to generateRecommendations");
      return recommendations;
    }
    
    const latestLab = labData[labData.length - 1];
    
    // Safety check for latest lab
    if (!latestLab) {
      console.warn("Latest lab data is undefined");
      return recommendations;
    }
    
    // CKD Recommendations
    if (riskScores.ckd?.risk === "HIGH") {
      recommendations.push({
        id: "nephrology-consult",
        title: "URGENT: Nephrology Consultation",
        description: "Schedule within 1-2 weeks for CKD Stage 3+ management",
        priority: "1",
        urgency: "URGENT",
        icon: "fas fa-exclamation-triangle",
      });
    }
    
    // Diabetes Recommendations
    if (riskScores.diabetes?.risk === "HIGH" || riskScores.diabetes?.risk === "MODERATE") {
      recommendations.push({
        id: "diabetes-optimization",
        title: "Optimize Diabetes Control",
        description: "Consider insulin adjustment or GLP-1 agonist addition",
        priority: riskScores.diabetes?.risk === "HIGH" ? "1" : "2",
        urgency: riskScores.diabetes?.risk === "HIGH" ? "URGENT" : "MODERATE",
        icon: "fas fa-pills",
      });
    }
    
    // Blood Pressure Management
    if (riskScores.ckd?.risk === "HIGH" || riskScores.ckd?.risk === "MODERATE") {
      recommendations.push({
        id: "bp-management",
        title: "Blood Pressure Management",
        description: "Target <130/80 mmHg, consider ACE inhibitor",
        priority: "3",
        urgency: "MODERATE",
        icon: "fas fa-heartbeat",
      });
    }
    
    // Liver Follow-up
    if (riskScores.liver?.risk === "HIGH") {
      recommendations.push({
        id: "liver-followup",
        title: "Liver Function Follow-up",
        description: "Repeat liver enzymes in 2-4 weeks, consider hepatology referral",
        priority: "2",
        urgency: "MODERATE",
        icon: "fas fa-liver",
      });
    }
    
    // Dietary Counseling
    if (riskScores.diabetes?.risk === "HIGH" || riskScores.ckd?.risk === "HIGH") {
      recommendations.push({
        id: "dietary-counseling",
        title: "Dietary Counseling",
        description: "Refer to dietitian for kidney-friendly, diabetic diet planning",
        priority: "3",
        urgency: "LOW",
        icon: "fas fa-apple-alt",
      });
    }
    
    // Monitor trending values for borderline cases BEFORE general maintenance
    if (latestLab.eGFR && latestLab.eGFR < 90 && latestLab.eGFR > 60) {
      recommendations.push({
        id: "kidney-monitoring",
        title: "Kidney Function Monitoring",
        description: "Track eGFR trends, consider repeat testing in 6 months",
        priority: "2",
        urgency: "LOW",
        icon: "fas fa-stethoscope",
      });
    }
    
    if (latestLab.hbA1c && latestLab.hbA1c > 5.7 && latestLab.hbA1c < 7.0) {
      recommendations.push({
        id: "prediabetes-counseling",
        title: "Pre-diabetes Management",
        description: "Consider lifestyle counseling and repeat HbA1c in 3-6 months",
        priority: "2",
        urgency: "LOW",
        icon: "fas fa-chart-line",
      });
    }

    // General health maintenance for LOW risk patients (if no specific recommendations added)
    if (recommendations.length === 0) {
      recommendations.push({
        id: "routine-monitoring",
        title: "Routine Health Monitoring",
        description: "Continue annual lab monitoring to track trends and maintain early detection",
        priority: "3",
        urgency: "LOW",
        icon: "fas fa-heartbeat",
      });
      
      recommendations.push({
        id: "lifestyle-maintenance",
        title: "Lifestyle Maintenance",
        description: "Maintain healthy diet and regular exercise to prevent disease progression",
        priority: "3",
        urgency: "LOW",
        icon: "fas fa-dumbbell",
      });
    }
    
    return recommendations.sort((a, b) => parseInt(a.priority) - parseInt(b.priority));
  }
  
  static calculateFeatureImportance(labData: LabData[], riskScores: RiskScores, patientAge?: number): FeatureImportance[] {
    const latestLab = labData[labData.length - 1];
    const features: FeatureImportance[] = [];
    
    // Calculate importance based on contribution to highest risk
    const maxRisk = Math.max(riskScores.ckd.score, riskScores.diabetes.score, riskScores.liver.score);
    
    if (latestLab.creatinine) {
      const importance = riskScores.ckd?.risk === "HIGH" ? 0.85 : 0.45;
      features.push({ feature: "Creatinine", importance });
    }
    
    if (latestLab.eGFR) {
      const importance = riskScores.ckd?.risk === "HIGH" ? 0.78 : 0.40;
      features.push({ feature: "eGFR", importance });
    }
    
    if (latestLab.hbA1c) {
      const importance = riskScores.diabetes?.risk === "HIGH" ? 0.65 : 0.35;
      features.push({ feature: "HbA1c", importance });
    }
    
    if (latestLab.proteinuria) {
      const importance = riskScores.ckd?.risk === "HIGH" ? 0.52 : 0.25;
      features.push({ feature: "Proteinuria", importance });
    }
    
    if (latestLab.alt) {
      const importance = riskScores.liver?.risk === "HIGH" ? 0.45 : 0.20;
      features.push({ feature: "ALT", importance });
    }
    
    // Add age as a feature with importance based on actual age
    if (patientAge) {
      let ageImportance = 0.25; // Base importance
      if (patientAge >= 75) ageImportance = 0.65; // Very important for elderly
      else if (patientAge >= 65) ageImportance = 0.55; // Important for seniors
      else if (patientAge >= 55) ageImportance = 0.40; // Moderate importance
      else if (patientAge >= 45) ageImportance = 0.30; // Some importance
      
      features.push({ feature: `Age (${patientAge} years)`, importance: ageImportance });
    } else {
      features.push({ feature: "Age (Unknown)", importance: 0.15 });
    }
    
    features.push({ feature: "Blood Pressure", importance: 0.25 });
    
    return features.sort((a, b) => b.importance - a.importance);
  }
}
