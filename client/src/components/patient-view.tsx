import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";

interface PatientViewProps {
  analysisData: any;
  selectedPatient?: string;
}

export default function PatientView({ analysisData, selectedPatient }: PatientViewProps) {
  // Fetch patient history if a patient is selected
  const { data: patientHistory = [] } = useQuery({
    queryKey: ["/api/patients/name", selectedPatient, "history"],
    enabled: !!selectedPatient,
  });

  // Type assertion for patientHistory
  const typedPatientHistory = (patientHistory as any[]) || [];
  if (!analysisData && (!selectedPatient || typedPatientHistory.length === 0)) {
    return (
      <div className="space-y-6">
        <div className="hero bg-gradient-to-r from-primary/10 to-secondary/10 rounded-box">
          <div className="hero-content text-center">
            <div className="max-w-md">
              <h2 className="text-2xl font-bold">Your Health Summary</h2>
              <p className="py-4">
                {selectedPatient 
                  ? `No health data found for ${selectedPatient}. Upload medical data to see your personalized health summary.`
                  : "Please select a patient and upload medical data to see the personalized health summary."
                }
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getRiskMessage = (risk: string, condition: string) => {
    switch (risk) {
      case "HIGH":
        return {
          badge: "Needs Attention",
          badgeClass: "bg-red-100 text-red-800",
          message: `Your ${condition.toLowerCase()} needs some extra care right now.`,
        };
      case "MODERATE":
        return {
          badge: "Monitor Closely",
          badgeClass: "bg-yellow-100 text-yellow-800",
          message: `Your ${condition.toLowerCase()} should be watched carefully.`,
        };
      case "LOW":
        return {
          badge: "Good",
          badgeClass: "bg-green-100 text-green-800",
          message: `Your ${condition.toLowerCase()} is functioning well.`,
        };
      default:
        return {
          badge: "Unknown",
          badgeClass: "bg-gray-100 text-gray-800",
          message: "Unable to assess at this time.",
        };
    }
  };

  const riskData = [
    {
      title: "Kidney Health",
      icon: "🫘",
      risk: analysisData.riskScores.ckd,
      condition: "kidneys",
    },
    {
      title: "Blood Sugar",
      icon: "🩸",
      risk: analysisData.riskScores.diabetes,
      condition: "diabetes management",
    },
    {
      title: "Liver Health",
      icon: "🫀",
      risk: analysisData.riskScores.liver,
      condition: "liver",
    },
  ];

  // Display current analysis or most recent historical data
  const displayData = analysisData || (typedPatientHistory.length > 0 ? typedPatientHistory[0] : null);

  return (
    <div className="space-y-6">
      {/* Patient Header */}
      {selectedPatient && (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-800 mb-2">{selectedPatient}'s Health Summary</h2>
                <p className="text-gray-600">
                  {typedPatientHistory.length > 0 
                    ? `${typedPatientHistory.length} analysis${typedPatientHistory.length > 1 ? 'es' : ''} on record`
                    : "Based on your recent lab tests and medical history, here's what we found:"
                  }
                </p>
              </div>
              {typedPatientHistory.length > 0 && (
                <div className="text-right">
                  <div className="text-sm text-gray-500">Latest Analysis</div>
                  <div className="text-lg font-semibold text-blue-600">
                    {new Date(typedPatientHistory[0]?.createdAt || Date.now()).toLocaleDateString()}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Patient History Timeline */}
      {typedPatientHistory.length > 1 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
              </svg>
              Health History Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {typedPatientHistory.map((analysis: any, index: number) => (
                <div key={analysis.id} className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg">
                  <div className="flex-shrink-0 w-2 h-2 bg-blue-600 rounded-full"></div>
                  <div className="flex-1">
                    <div className="font-medium text-sm">
                      Analysis #{typedPatientHistory.length - index}
                    </div>
                    <div className="text-xs text-gray-500">
                      {new Date(analysis.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className={`px-2 py-1 rounded ${
                      analysis.riskScores.ckd === 'HIGH' ? 'bg-red-100 text-red-800' :
                      analysis.riskScores.ckd === 'MODERATE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      Kidney: {analysis.riskScores.ckd}
                    </span>
                    <span className={`px-2 py-1 rounded ${
                      analysis.riskScores.diabetes === 'HIGH' ? 'bg-red-100 text-red-800' :
                      analysis.riskScores.diabetes === 'MODERATE' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      Diabetes: {analysis.riskScores.diabetes}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Patient-Friendly Overview */}
      {!displayData ? (
        <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardContent className="pt-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Health Summary</h2>
            <p className="text-gray-600">
              No analysis data available yet. Please upload your medical data to see your personalized health summary.
            </p>
          </CardContent>
        </Card>
      ) : null}

      {/* Simplified Risk Cards */}
      {displayData && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              title: "Kidney Health",
              icon: "🫘",
              risk: displayData.riskScores.ckd,
              condition: "kidneys",
            },
            {
              title: "Blood Sugar",
              icon: "🩸",
              risk: displayData.riskScores.diabetes,
              condition: "diabetes management",
            },
            {
              title: "Liver Health",
              icon: "🫀",
              risk: displayData.riskScores.liver,
              condition: "liver",
            },
          ].map((item) => {
            const riskInfo = getRiskMessage(item.risk, item.condition);
            return (
              <Card key={item.title} className="text-center">
                <CardContent className="pt-6">
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                  <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 ${riskInfo.badgeClass}`}>
                    {riskInfo.badge}
                  </div>
                  <p className="text-sm text-gray-600">{riskInfo.message}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Patient Recommendations */}
      {displayData && displayData.recommendations && (
        <Card>
          <CardHeader>
            <CardTitle>What You Can Do</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {displayData.recommendations.slice(0, 3).map((rec: any) => (
                <div
                  key={rec.id}
                  className={`flex items-start space-x-4 p-4 rounded-lg ${
                    rec.urgency === "URGENT"
                      ? "bg-red-50"
                      : rec.urgency === "MODERATE"
                      ? "bg-amber-50"
                      : "bg-blue-50"
                  }`}
                >
                  <div
                    className={`mt-1 text-xl ${
                      rec.urgency === "URGENT"
                        ? "text-red-500"
                        : rec.urgency === "MODERATE"
                        ? "text-amber-500"
                        : "text-blue-500"
                    }`}
                  >
                    {rec.urgency === "URGENT" ? "📅" : rec.urgency === "MODERATE" ? "🍎" : "💊"}
                  </div>
                  <div>
                    <h4
                      className={`font-semibold ${
                        rec.urgency === "URGENT"
                          ? "text-red-800"
                          : rec.urgency === "MODERATE"
                          ? "text-amber-800"
                          : "text-blue-800"
                      }`}
                    >
                      {rec.title.replace("URGENT: ", "")}
                    </h4>
                    <p
                      className={`text-sm ${
                        rec.urgency === "URGENT"
                          ? "text-red-700"
                          : rec.urgency === "MODERATE"
                          ? "text-amber-700"
                          : "text-blue-700"
                      }`}
                    >
                      {rec.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Simple Progress Information */}
      {displayData && displayData.labData && (
        <Card>
          <CardHeader>
            <CardTitle>Your Health Numbers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayData.labData.slice(-1).map((lab: any, index: number) => (
                <div key={index} className="space-y-2">
                  {lab.eGFR && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Kidney Function</div>
                      <div className="text-lg font-semibold">{lab.eGFR}</div>
                      <div className="text-xs text-gray-500">eGFR mL/min</div>
                    </div>
                  )}
                  {lab.hbA1c && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Blood Sugar Control</div>
                      <div className="text-lg font-semibold">{lab.hbA1c}%</div>
                      <div className="text-xs text-gray-500">HbA1c</div>
                    </div>
                  )}
                  {lab.creatinine && (
                    <div className="p-3 bg-gray-50 rounded-lg">
                      <div className="text-sm text-gray-600">Kidney Marker</div>
                      <div className="text-lg font-semibold">{lab.creatinine}</div>
                      <div className="text-xs text-gray-500">Creatinine mg/dL</div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            <div className="text-sm text-gray-600 mt-4">
              These numbers help us understand how well your body is working. Your doctor can explain what they mean for you.
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
