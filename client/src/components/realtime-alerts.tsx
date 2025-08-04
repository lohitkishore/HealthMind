import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, Clock, Bell, X } from "lucide-react";

interface RiskAlert {
  id: string;
  patientName: string;
  condition: string;
  severity: "HIGH" | "MODERATE" | "LOW";
  message: string;
  timestamp: Date;
  acknowledged: boolean;
}

interface RealtimeAlertsProps {
  analysisData?: any;
  selectedPatient?: string;
}

export default function RealtimeAlerts({ analysisData, selectedPatient }: RealtimeAlertsProps) {
  const [alerts, setAlerts] = useState<RiskAlert[]>([]);
  const [showAll, setShowAll] = useState(false);

  // Generate alerts based on analysis data
  useEffect(() => {
    if (analysisData && selectedPatient) {
      const newAlerts: RiskAlert[] = [];
      
      // Check for high-risk conditions
      if (analysisData.riskScores) {
        Object.entries(analysisData.riskScores).forEach(([condition, data]: [string, any]) => {
          if (data.risk === "HIGH") {
            newAlerts.push({
              id: `${selectedPatient}-${condition}-${Date.now()}`,
              patientName: selectedPatient,
              condition: condition.toUpperCase(),
              severity: "HIGH",
              message: `High risk ${condition} detected. Immediate clinical review recommended.`,
              timestamp: new Date(),
              acknowledged: false
            });
          } else if (data.risk === "MODERATE" && data.score > 0.6) {
            newAlerts.push({
              id: `${selectedPatient}-${condition}-${Date.now()}`,
              patientName: selectedPatient,
              condition: condition.toUpperCase(),
              severity: "MODERATE",
              message: `Moderate risk ${condition} trending upward. Consider enhanced monitoring.`,
              timestamp: new Date(),
              acknowledged: false
            });
          }
        });
      }

      // Check lab values for critical thresholds
      if (analysisData.labData && analysisData.labData.length > 0) {
        const latestLab = analysisData.labData[analysisData.labData.length - 1];
        
        if (latestLab.eGFR && latestLab.eGFR < 30) {
          newAlerts.push({
            id: `${selectedPatient}-egfr-critical-${Date.now()}`,
            patientName: selectedPatient,
            condition: "KIDNEY FUNCTION",
            severity: "HIGH",
            message: `Critical eGFR level (${latestLab.eGFR}). Nephrology consultation required.`,
            timestamp: new Date(),
            acknowledged: false
          });
        }

        if (latestLab.hbA1c && latestLab.hbA1c > 9.0) {
          newAlerts.push({
            id: `${selectedPatient}-hba1c-critical-${Date.now()}`,
            patientName: selectedPatient,
            condition: "DIABETES CONTROL",
            severity: "HIGH",
            message: `Poor diabetes control (HbA1c ${latestLab.hbA1c}%). Urgent intervention needed.`,
            timestamp: new Date(),
            acknowledged: false
          });
        }

        if (latestLab.alt && latestLab.alt > 120) {
          newAlerts.push({
            id: `${selectedPatient}-liver-critical-${Date.now()}`,
            patientName: selectedPatient,
            condition: "LIVER FUNCTION",
            severity: "HIGH",
            message: `Elevated liver enzymes (ALT ${latestLab.alt}). Hepatology evaluation needed.`,
            timestamp: new Date(),
            acknowledged: false
          });
        }
      }

      if (newAlerts.length > 0) {
        setAlerts(prev => [...newAlerts, ...prev.slice(0, 10)]); // Keep last 10 alerts
      }
    }
  }, [analysisData, selectedPatient]);

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  const dismissAlert = (alertId: string) => {
    setAlerts(prev => prev.filter(alert => alert.id !== alertId));
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "HIGH": return "bg-red-100 text-red-800 border-red-300";
      case "MODERATE": return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "LOW": return "bg-blue-100 text-blue-800 border-blue-300";
      default: return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getIcon = (severity: string) => {
    switch (severity) {
      case "HIGH": return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case "MODERATE": return <Clock className="h-4 w-4 text-yellow-600" />;
      default: return <Bell className="h-4 w-4 text-blue-600" />;
    }
  };

  const activeAlerts = alerts.filter(alert => !alert.acknowledged);
  const displayAlerts = showAll ? alerts : activeAlerts.slice(0, 3);

  if (alerts.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-green-600" />
            Real-time Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-green-600">
            <Bell className="h-8 w-8 mx-auto mb-2" />
            <p className="text-sm font-medium">No active alerts</p>
            <p className="text-xs text-gray-500">All patients within normal parameters</p>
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
            <Bell className="h-5 w-5 text-orange-600" />
            Real-time Alerts
            {activeAlerts.length > 0 && (
              <Badge variant="destructive" className="text-xs">
                {activeAlerts.length}
              </Badge>
            )}
          </div>
          {alerts.length > 3 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Show Less" : `Show All (${alerts.length})`}
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {displayAlerts.map((alert) => (
          <Alert key={alert.id} className={`${getSeverityColor(alert.severity)} ${alert.acknowledged ? 'opacity-60' : ''}`}>
            <div className="flex items-start justify-between w-full">
              <div className="flex items-start gap-3">
                {getIcon(alert.severity)}
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Badge variant="outline" className="text-xs">
                      {alert.condition}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {alert.timestamp.toLocaleTimeString()}
                    </span>
                  </div>
                  <AlertDescription className="text-sm">
                    <strong>{alert.patientName}:</strong> {alert.message}
                  </AlertDescription>
                </div>
              </div>
              <div className="flex gap-1">
                {!alert.acknowledged && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="text-xs px-2 py-1"
                  >
                    Acknowledge
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => dismissAlert(alert.id)}
                  className="text-xs px-2 py-1"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </Alert>
        ))}
        
        {activeAlerts.length > 0 && (
          <div className="pt-2 border-t">
            <p className="text-xs text-gray-500 text-center">
              {activeAlerts.length} active alert{activeAlerts.length !== 1 ? 's' : ''} requiring attention
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}