import { Card, CardContent } from "@/components/ui/card";

interface RiskCardProps {
  title: string;
  risk: "LOW" | "MODERATE" | "HIGH";
  score: number;
  icon: "kidney" | "diabetes" | "liver";
}

const iconMap = {
  kidney: (
    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
  ),
  diabetes: (
    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
    </svg>
  ),
  liver: (
    <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
      <path d="M12 3c-2.5 0-4.5 1-6 2.5C4.5 7 3 9 3 11.5c0 2 1 4 2.5 5.5C7 18.5 9 19.5 12 19.5c3 0 5-1 6.5-2.5C20 15.5 21 13.5 21 11.5c0-2.5-1.5-4.5-3-6C16.5 4 14.5 3 12 3zm-4 8c-.5 0-1-.5-1-1s.5-1 1-1 1 .5 1 1-.5 1-1 1zm4-3c-.5 0-1-.5-1-1s.5-1 1-1 1 .5 1 1-.5 1-1 1zm4 3c-.5 0-1-.5-1-1s.5-1 1-1 1 .5 1 1-.5 1-1 1z"/>
    </svg>
  ),
};

const riskConfig = {
  LOW: {
    color: "text-green-600",
    bgColor: "border-l-green-500",
    progressColor: "bg-green-500",
    textColor: "text-green-800",
  },
  MODERATE: {
    color: "text-yellow-600",
    bgColor: "border-l-yellow-500",
    progressColor: "bg-yellow-500",
    textColor: "text-yellow-800",
  },
  HIGH: {
    color: "text-red-600",
    bgColor: "border-l-red-500",
    progressColor: "bg-red-500",
    textColor: "text-red-800",
  },
};

export default function RiskCard({ title, risk, score, icon }: RiskCardProps) {
  const config = riskConfig[risk] || riskConfig.LOW;
  const percentage = Math.round(score * 100);

  return (
    <Card className={`border-l-4 ${config.bgColor}`}>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-medium text-gray-600">{title}</h3>
            <p className={`text-2xl font-bold ${config.textColor}`}>{risk}</p>
          </div>
          <div className={config.color}>
            {iconMap[icon]}
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Risk Score:</span>
            <span className="font-semibold">{typeof score === 'number' ? score.toFixed(2) : '0.00'}</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${config.progressColor}`}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
