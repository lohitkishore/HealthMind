import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Calendar, Target } from "lucide-react";

interface PredictiveTimelineProps {
  analysisData?: any;
  patientName?: string;
}

interface Prediction {
  condition: string;
  timeframe: string;
  risk: "INCREASING" | "STABLE" | "DECREASING";
  likelihood: number;
  timeline: string;
  recommendation: string;
}

export default function PredictiveTimeline({ analysisData, patientName }: PredictiveTimelineProps) {
  if (!analysisData || !patientName) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            6-Month Risk Prediction
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-500 text-center py-4">
            Select a patient with analysis data to view predictions
          </p>
        </CardContent>
      </Card>
    );
  }

  const generatePredictions = (): Prediction[] => {
    const predictions: Prediction[] = [];
    const riskScores = analysisData.riskScores;
    const labData = analysisData.labData;

    if (!riskScores || !labData?.length) return predictions;

    // Latest lab values for trend analysis
    const latestLab = labData[labData.length - 1];
    const hasHistoricalData = labData.length > 1;
    const previousLab = hasHistoricalData ? labData[labData.length - 2] : null;

    // CKD Prediction
    if (riskScores.ckd) {
      const currentScore = riskScores.ckd.score || 0;
      let trend: "INCREASING" | "STABLE" | "DECREASING" = "STABLE";
      
      if (hasHistoricalData && previousLab) {
        const eGFRTrend = latestLab.eGFR && previousLab.eGFR ? 
          (latestLab.eGFR < previousLab.eGFR ? "INCREASING" : "DECREASING") : "STABLE";
        trend = eGFRTrend as "INCREASING" | "STABLE" | "DECREASING";
      }

      const futureRisk = trend === "INCREASING" ? 
        Math.min(currentScore + 0.15, 0.95) : 
        trend === "DECREASING" ? Math.max(currentScore - 0.1, 0.05) : currentScore;

      // Make prediction dynamic based on current risk score
      const baseCKDProgression = currentScore >= 0.7 ? 18 : currentScore >= 0.5 ? 12 : 5;
      const adjustedCKDProgression = trend === "INCREASING" ? 
        Math.min(baseCKDProgression + 8, 30) : 
        trend === "DECREASING" ? Math.max(baseCKDProgression - 4, 3) : baseCKDProgression;

      predictions.push({
        condition: "Chronic Kidney Disease",
        timeframe: "6 months",
        risk: trend,
        likelihood: adjustedCKDProgression,
        timeline: trend === "INCREASING" ? "3-6 months" : "6-12 months",
        recommendation: trend === "INCREASING" ? 
          "Nephrology referral and ACE inhibitor optimization" :
          "Continue current management with regular monitoring"
      });
    }

    // Diabetes Prediction
    if (riskScores.diabetes) {
      const currentScore = riskScores.diabetes.score || 0;
      let trend: "INCREASING" | "STABLE" | "DECREASING" = "STABLE";
      
      if (hasHistoricalData && previousLab) {
        const hbA1cTrend = latestLab.hbA1c && previousLab.hbA1c ? 
          (latestLab.hbA1c > previousLab.hbA1c ? "INCREASING" : "DECREASING") : "STABLE";
        trend = hbA1cTrend as "INCREASING" | "STABLE" | "DECREASING";
      }

      const futureRisk = trend === "INCREASING" ? 
        Math.min(currentScore + 0.2, 0.95) : 
        trend === "DECREASING" ? Math.max(currentScore - 0.15, 0.05) : currentScore;

      // Make diabetes prediction dynamic
      const baseDiabetesProgression = currentScore >= 0.6 ? 25 : currentScore >= 0.4 ? 15 : 8;
      const adjustedDiabetesProgression = trend === "INCREASING" ? 
        Math.min(baseDiabetesProgression + 12, 40) : 
        trend === "DECREASING" ? Math.max(baseDiabetesProgression - 6, 4) : baseDiabetesProgression;

      predictions.push({
        condition: "Type 2 Diabetes Complications",
        timeframe: "6 months",
        risk: trend,
        likelihood: adjustedDiabetesProgression,
        timeline: trend === "INCREASING" ? "2-4 months" : "6-12 months",
        recommendation: trend === "INCREASING" ? 
          "Intensify diabetes management and lifestyle intervention" :
          "Maintain current diabetes control strategies"
      });
    }

    // Liver Disease Prediction
    if (riskScores.liver) {
      const currentScore = riskScores.liver.score || 0;
      let trend: "INCREASING" | "STABLE" | "DECREASING" = "STABLE";
      
      if (hasHistoricalData && previousLab) {
        const altTrend = latestLab.alt && previousLab.alt ? 
          (latestLab.alt > previousLab.alt ? "INCREASING" : "DECREASING") : "STABLE";
        trend = altTrend as "INCREASING" | "STABLE" | "DECREASING";
      }

      const futureRisk = trend === "INCREASING" ? 
        Math.min(currentScore + 0.18, 0.95) : 
        trend === "DECREASING" ? Math.max(currentScore - 0.12, 0.05) : currentScore;

      // Make liver prediction dynamic
      const baseLiverProgression = currentScore >= 0.6 ? 20 : currentScore >= 0.4 ? 10 : 4;
      const adjustedLiverProgression = trend === "INCREASING" ? 
        Math.min(baseLiverProgression + 10, 35) : 
        trend === "DECREASING" ? Math.max(baseLiverProgression - 5, 2) : baseLiverProgression;

      predictions.push({
        condition: "Liver Disease Progression",
        timeframe: "6 months",
        risk: trend,
        likelihood: adjustedLiverProgression,
        timeline: trend === "INCREASING" ? "4-8 months" : "8-12 months",
        recommendation: trend === "INCREASING" ? 
          "Hepatology consultation and medication review" :
          "Continue liver protection measures"
      });
    }

    return predictions;
  };

  const predictions = generatePredictions();

  const getTrendIcon = (risk: string) => {
    switch (risk) {
      case "INCREASING": return <TrendingUp className="h-4 w-4 text-red-500" />;
      case "DECREASING": return <TrendingDown className="h-4 w-4 text-green-500" />;
      default: return <Target className="h-4 w-4 text-blue-500" />;
    }
  };

  const getTrendColor = (risk: string) => {
    switch (risk) {
      case "INCREASING": return "text-red-600 bg-red-50 border-red-200";
      case "DECREASING": return "text-green-600 bg-green-50 border-green-200";
      default: return "text-blue-600 bg-blue-50 border-blue-200";
    }
  };

  const getRiskColor = (likelihood: number) => {
    if (likelihood >= 70) return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
    if (likelihood >= 40) return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
    return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          6-Month Risk Prediction for {patientName}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {predictions.length === 0 ? (
          <p className="text-gray-500 text-center py-4">
            Insufficient data for risk predictions
          </p>
        ) : (
          predictions.map((prediction, index) => (
            <div key={index} className={`border rounded-lg p-4 ${getTrendColor(prediction.risk)}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  {getTrendIcon(prediction.risk)}
                  <h4 className="font-semibold text-sm">{prediction.condition}</h4>
                </div>
                <Badge className={getRiskColor(prediction.likelihood)}>
                  {prediction.likelihood}% risk
                </Badge>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="font-medium mb-1">Projected Timeline:</p>
                  <p className="text-gray-700">{prediction.timeline}</p>
                </div>
                <div>
                  <p className="font-medium mb-1">Risk Trend:</p>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(prediction.risk)}
                    <span className="capitalize">{prediction.risk.toLowerCase()}</span>
                  </div>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-current border-opacity-20">
                <p className="font-medium text-sm mb-1">Recommended Action:</p>
                <p className="text-sm text-gray-700">{prediction.recommendation}</p>
              </div>
            </div>
          ))
        )}
        
        {predictions.length > 0 && (
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <Target className="h-4 w-4 text-blue-600" />
              <span className="font-medium text-blue-800 text-sm">AI Prediction Model</span>
            </div>
            <p className="text-xs text-blue-700">
              Predictions based on current lab trends, risk scores, and clinical algorithms. 
              These are estimates to guide clinical decision-making and should be validated with clinical assessment.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}