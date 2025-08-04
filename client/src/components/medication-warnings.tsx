import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Pill, Info, CheckCircle } from "lucide-react";

interface MedicationWarning {
  id: string;
  type: "INTERACTION" | "CONTRAINDICATION" | "MONITORING" | "DOSE_ADJUSTMENT";
  severity: "HIGH" | "MODERATE" | "LOW";
  title: string;
  description: string;
  medications: string[];
  recommendation: string;
}

interface MedicationWarningsProps {
  analysisData?: any;
  patientName?: string;
}

export default function MedicationWarnings({ analysisData, patientName }: MedicationWarningsProps) {
  const generateWarnings = (): MedicationWarning[] => {
    const warnings: MedicationWarning[] = [];
    
    if (!analysisData?.labData?.length) return warnings;

    const latestLab = analysisData.labData[analysisData.labData.length - 1];
    const riskScores = analysisData.riskScores;

    // Kidney Function Based Warnings
    if (latestLab.eGFR) {
      if (latestLab.eGFR < 30) {
        warnings.push({
          id: "ckd-stage4-5",
          type: "CONTRAINDICATION",
          severity: "HIGH",
          title: "Severe CKD - Multiple Drug Contraindications",
          description: "eGFR < 30 mL/min/1.73m² requires significant medication adjustments",
          medications: ["Metformin", "NSAIDs", "ACE Inhibitors (high dose)", "Gadolinium contrast"],
          recommendation: "Avoid metformin and NSAIDs completely. Reduce ACE inhibitor dose by 50%. Pre-hydrate before any contrast procedures."
        });
      } else if (latestLab.eGFR < 45) {
        warnings.push({
          id: "ckd-stage3b",
          type: "DOSE_ADJUSTMENT",
          severity: "MODERATE",
          title: "Moderate CKD - Dose Adjustments Required",
          description: "eGFR 30-44 mL/min/1.73m² requires careful medication dosing",
          medications: ["Metformin", "Gabapentin", "Allopurinol", "Digoxin"],
          recommendation: "Reduce metformin dose by 50%. Monitor renal function every 3-6 months. Adjust drug doses based on eGFR."
        });
      } else if (latestLab.eGFR < 60) {
        warnings.push({
          id: "ckd-stage3a",
          type: "MONITORING",
          severity: "LOW",
          title: "Mild-Moderate CKD - Enhanced Monitoring",
          description: "eGFR 45-59 mL/min/1.73m² requires increased vigilance",
          medications: ["NSAIDs", "ACE Inhibitors", "Diuretics"],
          recommendation: "Monitor renal function every 6 months. Use NSAIDs cautiously. Consider nephrology referral."
        });
      }
    }

    // Diabetes and Kidney Disease Combination
    if (riskScores?.diabetes?.risk === "HIGH" && riskScores?.ckd?.risk !== "LOW") {
      warnings.push({
        id: "diabetes-ckd-combo",
        type: "INTERACTION",
        severity: "HIGH",
        title: "Diabetes + CKD Combination Risk",
        description: "Diabetic nephropathy requires specialized medication management",
        medications: ["Metformin", "SGLT2 Inhibitors", "GLP-1 Agonists", "ACE Inhibitors"],
        recommendation: "Consider SGLT2 inhibitors for cardiovascular and renal protection. Monitor HbA1c and eGFR closely. Target HbA1c 7-8% in CKD."
      });
    }

    // Liver Function Warnings
    if (latestLab.alt && latestLab.alt > 80) {
      warnings.push({
        id: "elevated-liver-enzymes",
        type: "CONTRAINDICATION",
        severity: "MODERATE",
        title: "Elevated Liver Enzymes - Hepatotoxic Drug Caution",
        description: `ALT ${latestLab.alt} U/L (>2x upper limit) indicates liver stress`,
        medications: ["Statins", "Acetaminophen", "Methotrexate", "Amiodarone"],
        recommendation: "Avoid high-dose acetaminophen (>2g/day). Consider statin holiday. Monitor liver enzymes weekly until normalized."
      });
    }

    // Age-Based Warnings (if age data available)
    if (analysisData.patientAge && analysisData.patientAge >= 65) {
      warnings.push({
        id: "elderly-beers-criteria",
        type: "MONITORING",
        severity: "MODERATE",
        title: "Elderly Patient - Beers Criteria Review",
        description: "Patients ≥65 years require careful medication review",
        medications: ["Benzodiazepines", "Anticholinergics", "NSAIDs", "Muscle Relaxants"],
        recommendation: "Review all medications against Beers Criteria. Consider deprescribing inappropriate medications. Start low, go slow with new drugs."
      });
    }

    // Hypertension and CKD
    if (latestLab.bloodPressure && latestLab.bloodPressure.includes("140/") && riskScores?.ckd?.risk !== "LOW") {
      warnings.push({
        id: "htn-ckd-management",
        type: "MONITORING",
        severity: "MODERATE",
        title: "Hypertension in CKD - Careful BP Management",
        description: "Blood pressure control crucial in kidney disease progression",
        medications: ["ACE Inhibitors", "ARBs", "Calcium Channel Blockers", "Diuretics"],
        recommendation: "Target BP <130/80 mmHg. Monitor potassium and creatinine 1-2 weeks after ACE/ARB initiation. Consider cardio-renal protective agents."
      });
    }

    return warnings;
  };

  const warnings = generateWarnings();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "HIGH": return "bg-red-50 border-red-200 text-red-800";
      case "MODERATE": return "bg-yellow-50 border-yellow-200 text-yellow-800";
      case "LOW": return "bg-blue-50 border-blue-200 text-blue-800";
      default: return "bg-gray-50 border-gray-200 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "CONTRAINDICATION": return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case "INTERACTION": return <AlertTriangle className="h-4 w-4 text-orange-600" />;
      case "DOSE_ADJUSTMENT": return <Pill className="h-4 w-4 text-yellow-600" />;
      case "MONITORING": return <Info className="h-4 w-4 text-blue-600" />;
      default: return <Info className="h-4 w-4" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "CONTRAINDICATION": return "Contraindicated";
      case "INTERACTION": return "Drug Interaction";
      case "DOSE_ADJUSTMENT": return "Dose Adjustment";
      case "MONITORING": return "Enhanced Monitoring";
      default: return type;
    }
  };

  if (warnings.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-green-600" />
            Medication Safety Check
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-green-600">
            <CheckCircle className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm font-medium">No medication warnings identified</p>
            <p className="text-xs text-gray-500">Current lab values show no major contraindications</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-orange-600" />
            Medication Warnings for {patientName}
            <Badge variant="outline" className="text-xs">
              {warnings.length} Alert{warnings.length !== 1 ? 's' : ''}
            </Badge>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {warnings.map((warning) => (
          <Alert key={warning.id} className={`${getSeverityColor(warning.severity)} border-l-4`}>
            <div className="flex items-start gap-3">
              {getTypeIcon(warning.type)}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline" className="text-xs">
                    {getTypeLabel(warning.type)}
                  </Badge>
                  <Badge className={`text-xs ${warning.severity === 'HIGH' ? 'bg-red-100 text-red-800' : warning.severity === 'MODERATE' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'}`}>
                    {warning.severity}
                  </Badge>
                </div>
                
                <h4 className="font-semibold text-sm mb-1">{warning.title}</h4>
                <AlertDescription className="text-sm mb-3">
                  {warning.description}
                </AlertDescription>

                <div className="space-y-2 text-sm">
                  <div>
                    <span className="font-medium">Affected Medications:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {warning.medications.map((med, idx) => (
                        <Badge key={idx} variant="secondary" className="text-xs">
                          {med}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="bg-white bg-opacity-50 p-2 rounded border">
                    <span className="font-medium">Clinical Recommendation:</span>
                    <p className="mt-1 text-sm">{warning.recommendation}</p>
                  </div>
                </div>
              </div>
            </div>
          </Alert>
        ))}
        
        <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <Info className="h-4 w-4 text-blue-600" />
            <span className="font-medium text-blue-800 text-sm">Clinical Decision Support</span>
          </div>
          <p className="text-xs text-blue-700">
            These warnings are based on current lab values and established clinical guidelines. 
            Always consult current prescribing information and consider individual patient factors 
            before making medication decisions. Review with pharmacist for complex interactions.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}