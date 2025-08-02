import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface PatientViewProps {
  analysisData: any;
}

export default function PatientView({ analysisData }: PatientViewProps) {
  if (!analysisData) {
    return (
      <div className="space-y-6">
        <div className="hero bg-gradient-to-r from-primary/10 to-secondary/10 rounded-box">
          <div className="hero-content text-center">
            <div className="max-w-md">
              <h2 className="text-2xl font-bold">Your Health Summary</h2>
              <p className="py-4">
                Please upload your medical data first to see your personalized health summary.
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

  return (
    <div className="space-y-6">
      {/* Patient-Friendly Overview */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Your Health Summary</h2>
          <p className="text-gray-600">
            Based on your recent lab tests and medical history, here's what we found:
          </p>
        </CardContent>
      </Card>

      {/* Simplified Risk Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {riskData.map((item) => {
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

      {/* Patient Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle>What You Can Do</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analysisData.recommendations.slice(0, 3).map((rec: any) => (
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

      {/* Simple Progress Information */}
      <Card>
        <CardHeader>
          <CardTitle>Your Health Numbers</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {analysisData.labData.slice(-1).map((lab: any, index: number) => (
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
    </div>
  );
}
