import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, TrendingDown, AlertTriangle } from "lucide-react";

interface PredictiveTimelineProps {
  riskScores: any;
  labData: any[];
}

export default function PredictiveTimeline({ riskScores, labData }: PredictiveTimelineProps) {
  // Calculate time-to-event predictions based on current trends
  const calculatePredictions = () => {
    const latest = labData[labData.length - 1];
    const predictions = [];

    // eGFR decline prediction
    if (latest?.eGFR && riskScores?.ckd) {
      const currentEGFR = latest.eGFR;
      let timeToStage4 = null;
      let timeToDialysis = null;

      if (currentEGFR > 30 && riskScores.ckd.score > 0.5) {
        // Estimate decline rate based on risk score
        const annualDeclineRate = riskScores.ckd.score * 8; // 0-8 mL/min/year decline
        timeToStage4 = Math.max(0, (currentEGFR - 30) / annualDeclineRate);
        timeToDialysis = Math.max(0, (currentEGFR - 15) / annualDeclineRate);
      }

      if (timeToStage4 && timeToStage4 < 10) {
        const months = Math.round(timeToStage4 * 12);
        predictions.push({
          event: "Stage 4 CKD (eGFR < 30)",
          timeframe: months === 1 ? "1 month" : `${months} months`,
          severity: timeToStage4 < 2 ? "critical" : timeToStage4 < 5 ? "high" : "moderate",
          description: "Severe kidney function decline requiring nephrology referral"
        });
      }

      if (timeToDialysis && timeToDialysis < 15) {
        const months = Math.round(timeToDialysis * 12);
        predictions.push({
          event: "Potential Dialysis Need (eGFR < 15)",
          timeframe: months === 1 ? "1 month" : `${months} months`,
          severity: timeToDialysis < 3 ? "critical" : timeToDialysis < 7 ? "high" : "moderate",
          description: "End-stage renal disease requiring renal replacement therapy"
        });
      }
    }

    // HbA1c target prediction
    if (latest?.hbA1c && riskScores?.diabetes && latest.hbA1c > 7.0) {
      const targetImprovement = latest.hbA1c - 7.0;
      const expectedImprovementRate = 0.5; // 0.5% per 6 months with treatment
      const timeToTarget = targetImprovement / expectedImprovementRate * 6;

      if (timeToTarget < 24) {
        const months = Math.round(timeToTarget);
        predictions.push({
          event: "HbA1c Target Achievement (<7%)",
          timeframe: months === 1 ? "1 month" : `${months} months`,
          severity: "moderate",
          description: "Diabetes control optimization with current intervention trajectory"
        });
      }
    }

    // Liver enzyme normalization
    if (latest?.alt && latest.alt > 40 && riskScores?.liver) {
      const timeToNormal = Math.max(3, (latest.alt - 40) / 10);
      const months = Math.round(timeToNormal);
      predictions.push({
        event: "ALT Normalization (<40 U/L)",
        timeframe: months === 1 ? "1 month" : `${months} months`,
        severity: latest.alt > 100 ? "high" : "moderate",
        description: "Liver function improvement with appropriate intervention"
      });
    }

    return predictions;
  };

  const predictions = calculatePredictions();

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-100 text-red-800 border-red-200';
      case 'high': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'high': return <TrendingDown className="h-4 w-4 text-orange-600" />;
      default: return <Clock className="h-4 w-4 text-blue-600" />;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Clock className="h-5 w-5" />
          Predictive Timeline
        </CardTitle>
      </CardHeader>
      <CardContent>
        {predictions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="h-12 w-12 mx-auto mb-2 opacity-50" />
            <p>No critical progression events predicted</p>
            <p className="text-sm">Current risk levels suggest stable disease course</p>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-gray-600 mb-4">
              Time-to-event predictions based on current lab trends and risk scores
            </p>
            
            {predictions.map((prediction, index) => (
              <div key={index} className={`p-4 rounded-lg border ${getSeverityColor(prediction.severity)}`}>
                <div className="flex items-start gap-3">
                  {getSeverityIcon(prediction.severity)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-semibold text-sm">{prediction.event}</h4>
                      <Badge variant="outline" className="text-xs font-medium px-2 py-1 bg-white">
                        {prediction.timeframe}
                      </Badge>
                    </div>
                    <p className="text-sm opacity-90">{prediction.description}</p>
                  </div>
                </div>
              </div>
            ))}
            
            <div className="mt-6 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-sm text-blue-800">
                <strong>Clinical Note:</strong> These predictions are estimates based on current data trends. 
                Timelines may change significantly with intervention, lifestyle modifications, or disease progression variations.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}