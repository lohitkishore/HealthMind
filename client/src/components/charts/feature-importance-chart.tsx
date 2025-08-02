import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

interface FeatureImportanceChartProps {
  featureImportance: Array<{
    feature: string;
    importance: number;
  }>;
}

export default function FeatureImportanceChart({ featureImportance }: FeatureImportanceChartProps) {
  const data = {
    labels: featureImportance.map(f => f.feature),
    datasets: [
      {
        label: "Importance",
        data: featureImportance.map(f => f.importance),
        backgroundColor: "rgba(59, 130, 246, 0.8)",
        borderColor: "rgba(59, 130, 246, 1)",
        borderWidth: 1,
      },
    ],
  };

  const options = {
    indexAxis: "y" as const,
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        callbacks: {
          label: function (context: any) {
            return `Importance: ${(context.parsed.x * 100).toFixed(1)}%`;
          },
        },
      },
    },
    scales: {
      x: {
        beginAtZero: true,
        max: 1,
        ticks: {
          callback: function (value: any) {
            return `${(value * 100).toFixed(0)}%`;
          },
        },
      },
    },
  };

  return <Bar data={data} options={options} />;
}
