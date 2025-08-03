import { AIAnalysis, LabData } from "@shared/schema";

export class GPTAnalyzer {
  static analyzePatientData(labData: LabData[], clinicalNotes?: string, age?: number, geneticPredispositions?: string[]): AIAnalysis {
    const symptoms: string[] = [];
    const keyFindings: string[] = [];
    
    // Analyze lab data
    const latestLab = labData[labData.length - 1];
    
    // Kidney function analysis
    if (latestLab.eGFR && latestLab.eGFR < 60) {
      symptoms.push(`eGFR decline to ${latestLab.eGFR} mL/min suggests Stage 3+ CKD`);
      keyFindings.push("Reduced kidney function detected");
    }
    
    if (latestLab.creatinine && latestLab.creatinine > 1.5) {
      symptoms.push(`Elevated creatinine levels (${latestLab.creatinine} mg/dL) indicate potential kidney dysfunction`);
      keyFindings.push("Elevated creatinine levels");
    }
    
    // Diabetes analysis
    if (latestLab.hbA1c && latestLab.hbA1c > 7.0) {
      symptoms.push(`HbA1c at ${latestLab.hbA1c}% shows suboptimal diabetes control`);
      keyFindings.push("Poor glycemic control");
    }
    
    // Proteinuria analysis
    if (latestLab.proteinuria && (latestLab.proteinuria.includes("2+") || latestLab.proteinuria.includes("3+"))) {
      symptoms.push("Proteinuria present (2+ on dipstick)");
      keyFindings.push("Significant proteinuria detected");
    }
    
    // Liver function analysis
    if (latestLab.alt && latestLab.alt > 40) {
      symptoms.push(`Elevated ALT (${latestLab.alt} U/L) suggests liver inflammation`);
      keyFindings.push("Elevated liver enzymes");
    }
    
    // Analyze clinical notes if provided
    if (clinicalNotes) {
      const notesLower = clinicalNotes.toLowerCase();
      
      if (notesLower.includes("fatigue") || notesLower.includes("tired")) {
        symptoms.push("Patient reports fatigue and weakness");
      }
      
      if (notesLower.includes("swelling") || notesLower.includes("edema")) {
        symptoms.push("Lower extremity edema noted");
      }
      
      if (notesLower.includes("shortness of breath") || notesLower.includes("dyspnea")) {
        symptoms.push("Dyspnea on exertion reported");
      }
    }
    
    // Generate clinical reasoning based on findings, incorporating age and genetic factors
    let reasoning = "Based on the available data";
    if (age) reasoning += ` for this ${age}-year-old patient`;
    if (geneticPredispositions && geneticPredispositions.length > 0) {
      reasoning += ` with genetic predisposition to ${geneticPredispositions.join(', ')}`;
    }
    reasoning += ", ";
    
    const hasKidneyIssues = symptoms.some(s => s.includes("eGFR") || s.includes("creatinine") || s.includes("proteinuria"));
    const hasDiabetesIssues = symptoms.some(s => s.includes("HbA1c"));
    const hasLiverIssues = symptoms.some(s => s.includes("ALT"));
    
    // Consider age-related risk factors
    let ageRiskFactors = "";
    if (age && age > 65) {
      ageRiskFactors = " Advanced age increases risk for progressive kidney disease and diabetes complications.";
    } else if (age && age > 50) {
      ageRiskFactors = " Age-related changes warrant careful monitoring for chronic disease progression.";
    }
    
    // Consider genetic predisposition impact
    let geneticRiskFactors = "";
    if (geneticPredispositions && geneticPredispositions.length > 0) {
      const predispositionText = geneticPredispositions.map(p => {
        switch(p) {
          case 'ckd': return 'chronic kidney disease';
          case 'diabetes': return 'diabetes';
          case 'liver': return 'liver disease';
          default: return p;
        }
      }).join(' and ');
      geneticRiskFactors = ` The genetic predisposition to ${predispositionText} significantly increases lifetime risk and necessitates aggressive preventive monitoring.`;
    }
    
    if (hasKidneyIssues && hasDiabetesIssues) {
      reasoning += "the patient presents with multiple indicators of progressive chronic kidney disease, likely secondary to diabetic nephropathy. " +
                  "The combination of reduced eGFR, elevated creatinine, and proteinuria in the context of diabetes mellitus suggests " +
                  "need for immediate nephrology consultation and aggressive diabetes management.";
    } else if (hasKidneyIssues) {
      reasoning += "there are concerning signs of kidney dysfunction that require immediate attention. " +
                  "The decline in kidney function warrants nephrology evaluation and careful monitoring.";
    } else if (hasDiabetesIssues) {
      reasoning += "diabetes management needs optimization to prevent long-term complications. " +
                  "Current glycemic control is suboptimal and requires intervention.";
    } else if (hasLiverIssues) {
      reasoning += "there are signs of liver inflammation that require further investigation and monitoring.";
    }
    
    // Add age and genetic factors to reasoning
    reasoning += ageRiskFactors + geneticRiskFactors;
    
    return {
      symptoms: symptoms.length > 0 ? symptoms : ["No significant abnormalities detected in current analysis"],
      reasoning,
      keyFindings: keyFindings.length > 0 ? keyFindings : ["Routine monitoring recommended"],
    };
  }
}
