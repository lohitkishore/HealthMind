import { useEffect, useRef } from "react";
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js";
import { Radar } from "react-chartjs-2";

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

interface RiskRadarChartProps {
  riskScores: {
    ckd_score: number;
    diabetes_score: number;
    liver_score: number;
  };
}

export default function RiskRadarChart({ riskScores }: RiskRadarChartProps) {
  const data = {
    labels: ["CKD", "Diabetes", "Liver", "Cardiovascular", "Metabolic"],
    datasets: [
      {
        label: "Risk Level",
        data: [
          riskScores.ckd_score * 100,
          riskScores.diabetes_score * 100,
          riskScores.liver_score * 100,
          35, // Mock cardiovascular risk
          28, // Mock metabolic risk
        ],
        backgroundColor: "rgba(59, 130, 246, 0.2)",
        borderColor: "rgba(59, 130, 246, 1)",
        pointBackgroundColor: "rgba(59, 130, 246, 1)",
        pointBorderColor: "#fff",
        pointHoverBackgroundColor: "#fff",
        pointHoverBorderColor: "rgba(59, 130, 246, 1)",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20,
        },
      },
    },
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            return `${context.dataset.label}: ${context.parsed.r.toFixed(1)}%`;
          },
        },
      },
    },
  };

  return <Radar data={data} options={options} />;
}
