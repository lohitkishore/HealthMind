import { RiskScores, RiskLevel, FeatureImportance, Recommendation, LabData } from "@shared/schema";

export class RiskDetector {
  static calculateRiskScores(labData: LabData[]): RiskScores {
    const latestLab = labData[labData.length - 1];
    
    // CKD Risk Calculation
    let ckdScore = 0;
    if (latestLab.eGFR) {
      if (latestLab.eGFR < 30) ckdScore += 0.4;
      else if (latestLab.eGFR < 45) ckdScore += 0.3;
      else if (latestLab.eGFR < 60) ckdScore += 0.2;
      else if (latestLab.eGFR < 90) ckdScore += 0.1;
    }
    
    if (latestLab.creatinine) {
      if (latestLab.creatinine > 2.0) ckdScore += 0.3;
      else if (latestLab.creatinine > 1.5) ckdScore += 0.2;
      else if (latestLab.creatinine > 1.2) ckdScore += 0.1;
    }
    
    if (latestLab.proteinuria && (latestLab.proteinuria.includes("2+") || latestLab.proteinuria.includes("3+"))) {
      ckdScore += 0.2;
    }
    
    // Diabetes Risk Calculation
    let diabetesScore = 0;
    if (latestLab.hbA1c) {
      if (latestLab.hbA1c > 9.0) diabetesScore += 0.4;
      else if (latestLab.hbA1c > 8.0) diabetesScore += 0.3;
      else if (latestLab.hbA1c > 7.0) diabetesScore += 0.2;
      else if (latestLab.hbA1c > 6.5) diabetesScore += 0.1;
    }
    
    // Add risk for poor kidney function in diabetics
    if (latestLab.hbA1c && latestLab.hbA1c > 7.0 && latestLab.eGFR && latestLab.eGFR < 60) {
      diabetesScore += 0.1;
    }
    
    // Liver Risk Calculation
    let liverScore = 0;
    if (latestLab.alt) {
      if (latestLab.alt > 100) liverScore += 0.3;
      else if (latestLab.alt > 60) liverScore += 0.2;
      else if (latestLab.alt > 40) liverScore += 0.1;
    }
    
    // Cap scores at 1.0
    ckdScore = Math.min(ckdScore, 1.0);
    diabetesScore = Math.min(diabetesScore, 1.0);
    liverScore = Math.min(liverScore, 1.0);
    
    // Convert to risk levels
    const getRiskLevel = (score: number): RiskLevel => {
      if (score >= 0.6) return "HIGH";
      if (score >= 0.3) return "MODERATE";
      return "LOW";
    };
    
    return {
      ckd: getRiskLevel(ckdScore),
      ckd_score: ckdScore,
      diabetes: getRiskLevel(diabetesScore),
      diabetes_score: diabetesScore,
      liver: getRiskLevel(liverScore),
      liver_score: liverScore,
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
    if (riskScores.ckd === "HIGH") {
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
    if (riskScores.diabetes === "HIGH" || riskScores.diabetes === "MODERATE") {
      recommendations.push({
        id: "diabetes-optimization",
        title: "Optimize Diabetes Control",
        description: "Consider insulin adjustment or GLP-1 agonist addition",
        priority: riskScores.diabetes === "HIGH" ? "1" : "2",
        urgency: riskScores.diabetes === "HIGH" ? "URGENT" : "MODERATE",
        icon: "fas fa-pills",
      });
    }
    
    // Blood Pressure Management
    if (riskScores.ckd === "HIGH" || riskScores.ckd === "MODERATE") {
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
    if (riskScores.liver === "HIGH") {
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
    if (riskScores.diabetes === "HIGH" || riskScores.ckd === "HIGH") {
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
  
  static calculateFeatureImportance(labData: LabData[], riskScores: RiskScores): FeatureImportance[] {
    const latestLab = labData[labData.length - 1];
    const features: FeatureImportance[] = [];
    
    // Calculate importance based on contribution to highest risk
    const maxRisk = Math.max(riskScores.ckd_score, riskScores.diabetes_score, riskScores.liver_score);
    
    if (latestLab.creatinine) {
      const importance = riskScores.ckd === "HIGH" ? 0.85 : 0.45;
      features.push({ feature: "Creatinine", importance });
    }
    
    if (latestLab.eGFR) {
      const importance = riskScores.ckd === "HIGH" ? 0.78 : 0.40;
      features.push({ feature: "eGFR", importance });
    }
    
    if (latestLab.hbA1c) {
      const importance = riskScores.diabetes === "HIGH" ? 0.65 : 0.35;
      features.push({ feature: "HbA1c", importance });
    }
    
    if (latestLab.proteinuria) {
      const importance = riskScores.ckd === "HIGH" ? 0.52 : 0.25;
      features.push({ feature: "Proteinuria", importance });
    }
    
    if (latestLab.alt) {
      const importance = riskScores.liver === "HIGH" ? 0.45 : 0.20;
      features.push({ feature: "ALT", importance });
    }
    
    // Add demographic factors with lower importance
    features.push({ feature: "Age", importance: 0.38 });
    features.push({ feature: "Blood Pressure", importance: 0.25 });
    
    return features.sort((a, b) => b.importance - a.importance);
  }
}
