import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Heart, Scale, TrendingUp, AlertCircle } from "lucide-react";

interface MetabolicSyndromeScoreProps {
  labData: any[];
  patientAge?: number;
  patientGender?: string;
}

export default function MetabolicSyndromeScore({ labData, patientAge, patientGender }: MetabolicSyndromeScoreProps) {
  const calculateMetabolicScore = () => {
    const latest = labData[labData.length - 1];
    if (!latest) return null;

    let score = 0;
    let maxScore = 5;
    const factors = [];

    // Factor 1: Glucose/HbA1c (Diabetes risk)
    if (latest.hbA1c) {
      if (latest.hbA1c >= 6.5) {
        score += 1;
        factors.push({ name: "Diabetes (HbA1c ≥6.5%)", value: `${latest.hbA1c}%`, status: "abnormal" });
      } else if (latest.hbA1c >= 5.7) {
        score += 0.5;
        factors.push({ name: "Pre-diabetes (HbA1c 5.7-6.4%)", value: `${latest.hbA1c}%`, status: "borderline" });
      } else {
        factors.push({ name: "Normal glucose", value: `${latest.hbA1c}%`, status: "normal" });
      }
    }

    // Factor 2: Kidney function (Metabolic stress indicator)
    if (latest.eGFR) {
      if (latest.eGFR < 60) {
        score += 1;
        factors.push({ name: "Reduced kidney function", value: `${latest.eGFR} mL/min`, status: "abnormal" });
      } else if (latest.eGFR < 90) {
        score += 0.3;
        factors.push({ name: "Mildly reduced kidney function", value: `${latest.eGFR} mL/min`, status: "borderline" });
      } else {
        factors.push({ name: "Normal kidney function", value: `${latest.eGFR} mL/min`, status: "normal" });
      }
    }

    // Factor 3: Liver enzymes (Metabolic liver involvement)
    if (latest.alt) {
      if (latest.alt > 60) {
        score += 1;
        factors.push({ name: "Elevated liver enzymes", value: `${latest.alt} U/L`, status: "abnormal" });
      } else if (latest.alt > 40) {
        score += 0.5;
        factors.push({ name: "Mildly elevated ALT", value: `${latest.alt} U/L`, status: "borderline" });
      } else {
        factors.push({ name: "Normal liver enzymes", value: `${latest.alt} U/L`, status: "normal" });
      }
    }

    // Factor 4: Age-related metabolic risk
    if (patientAge) {
      if (patientAge >= 65) {
        score += 0.8;
        factors.push({ name: "Advanced age risk", value: `${patientAge} years`, status: "abnormal" });
      } else if (patientAge >= 50) {
        score += 0.4;
        factors.push({ name: "Moderate age risk", value: `${patientAge} years`, status: "borderline" });
      } else {
        factors.push({ name: "Low age risk", value: `${patientAge} years`, status: "normal" });
      }
    }

    // Factor 5: Combined risk (synergistic effects)
    const hasMultipleRisks = factors.filter(f => f.status === "abnormal").length >= 2;
    if (hasMultipleRisks) {
      score += 0.7;
      factors.push({ name: "Multiple risk synergy", value: "Present", status: "abnormal" });
    }

    const percentage = Math.min(100, (score / maxScore) * 100);
    const level = percentage >= 70 ? "HIGH" : percentage >= 40 ? "MODERATE" : "LOW";

    return {
      score: percentage,
      level,
      factors,
      rawScore: score,
      maxScore
    };
  };

  const result = calculateMetabolicScore();

  if (!result) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Metabolic Syndrome Risk
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            Insufficient data for metabolic syndrome assessment
          </div>
        </CardContent>
      </Card>
    );
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'HIGH': return 'text-red-600 bg-red-50 border-red-200';
      case 'MODERATE': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'LOW': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getFactorIcon = (status: string) => {
    switch (status) {
      case 'abnormal': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'borderline': return <TrendingUp className="h-4 w-4 text-yellow-500" />;
      case 'normal': return <div className="h-4 w-4 rounded-full bg-green-500" />;
      default: return null;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Heart className="h-5 w-5" />
          Metabolic Syndrome Risk Score
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Overall Score */}
        <div className="text-center space-y-3">
          <div className="flex items-center justify-center gap-3">
            <div className="text-3xl font-bold">{result.score.toFixed(0)}%</div>
            <Badge className={`${getLevelColor(result.level)} px-3 py-1`}>
              {result.level} RISK
            </Badge>
          </div>
          <Progress value={result.score} className="w-full h-3" />
          <p className="text-sm text-gray-600">
            Comprehensive metabolic health assessment combining multiple risk factors
          </p>
        </div>

        {/* Risk Factors Breakdown */}
        <div className="space-y-3">
          <h4 className="font-medium">Risk Factor Analysis</h4>
          {result.factors.map((factor, index) => (
            <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                {getFactorIcon(factor.status)}
                <span className="text-sm font-medium">{factor.name}</span>
              </div>
              <div className="text-right">
                <div className="text-sm font-semibold">{factor.value}</div>
                <div className={`text-xs ${
                  factor.status === 'abnormal' ? 'text-red-600' :
                  factor.status === 'borderline' ? 'text-yellow-600' :
                  'text-green-600'
                }`}>
                  {factor.status}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Clinical Interpretation */}
        <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">Clinical Interpretation</h4>
          <div className="text-sm text-blue-800 space-y-1">
            {result.level === 'HIGH' && (
              <>
                <p>• High metabolic syndrome risk requires immediate attention</p>
                <p>• Consider comprehensive metabolic panel and cardiovascular assessment</p>
                <p>• Lifestyle interventions and possible pharmacotherapy indicated</p>
              </>
            )}
            {result.level === 'MODERATE' && (
              <>
                <p>• Moderate risk suggests developing metabolic dysfunction</p>
                <p>• Lifestyle modifications strongly recommended</p>
                <p>• Monitor closely for progression to higher risk category</p>
              </>
            )}
            {result.level === 'LOW' && (
              <>
                <p>• Low metabolic syndrome risk - maintain current health status</p>
                <p>• Continue preventive care and regular monitoring</p>
                <p>• Excellent foundation for long-term metabolic health</p>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}