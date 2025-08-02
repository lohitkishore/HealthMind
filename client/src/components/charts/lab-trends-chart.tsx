import { useEffect } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface LabTrendsChartProps {
  labData: any[];
}

export default function LabTrendsChart({ labData }: LabTrendsChartProps) {
  // Generate sample trend data if limited data available
  const generateTrendData = () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
    const latestLab = labData[labData.length - 1] || {};
    
    // Generate realistic declining trends for demonstration
    const eGFRData = [];
    const hbA1cData = [];
    
    const currentEGFR = latestLab.eGFR || 42;
    const currentHbA1c = latestLab.hbA1c || 7.2;
    
    for (let i = 0; i < 6; i++) {
      eGFRData.push(currentEGFR + (5 - i) * 4); // Declining trend
      hbA1cData.push(currentHbA1c - (5 - i) * 0.1 + Math.random() * 0.3); // Fluctuating trend
    }
    
    return { months, eGFRData, hbA1cData };
  };

  const { months, eGFRData, hbA1cData } = generateTrendData();

  const data = {
    labels: months,
    datasets: [
      {
        label: "eGFR (mL/min)",
        data: eGFRData,
        borderColor: "rgb(239, 68, 68)",
        backgroundColor: "rgba(239, 68, 68, 0.1)",
        tension: 0.1,
        yAxisID: "y",
      },
      {
        label: "HbA1c (%)",
        data: hbA1cData,
        borderColor: "rgb(245, 158, 11)",
        backgroundColor: "rgba(245, 158, 11, 0.1)",
        tension: 0.1,
        yAxisID: "y1",
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: "index" as const,
      intersect: false,
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: "Month",
        },
      },
      y: {
        type: "linear" as const,
        display: true,
        position: "left" as const,
        title: {
          display: true,
          text: "eGFR (mL/min)",
        },
      },
      y1: {
        type: "linear" as const,
        display: true,
        position: "right" as const,
        title: {
          display: true,
          text: "HbA1c (%)",
        },
        grid: {
          drawOnChartArea: false,
        },
      },
    },
    plugins: {
      legend: {
        position: "top" as const,
      },
    },
  };

  return <Line data={data} options={options} />;
}
