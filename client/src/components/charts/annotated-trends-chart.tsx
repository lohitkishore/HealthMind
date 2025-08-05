import { Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, plugins } from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

interface AnnotatedTrendsChartProps {
  labData: any[];
  annotations?: {
    date: string;
    value: number;
    label: string;
    type: 'threshold' | 'risk_change' | 'critical';
  }[];
}

export default function AnnotatedTrendsChart({ labData, annotations = [] }: AnnotatedTrendsChartProps) {
  const sortedData = [...labData].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const chartData = {
    labels: sortedData.map(d => new Date(d.date).toLocaleDateString()),
    datasets: [
      {
        label: 'eGFR (mL/min/1.73m²)',
        data: sortedData.map(d => d.eGFR),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        tension: 0.3,
        pointRadius: 6,
        pointHoverRadius: 8,
      },
      {
        label: 'HbA1c (%)',
        data: sortedData.map(d => d.hbA1c),
        borderColor: 'rgb(239, 68, 68)',
        backgroundColor: 'rgba(239, 68, 68, 0.1)',
        tension: 0.3,
        pointRadius: 6,
        pointHoverRadius: 8,
        yAxisID: 'y1',
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'top' as const,
      },
      title: {
        display: false,
      },
      tooltip: {
        callbacks: {
          afterBody: function(context: any) {
            const dataIndex = context[0].dataIndex;
            const relevantAnnotations = annotations.filter(ann => 
              sortedData[dataIndex] && 
              new Date(ann.date).toDateString() === new Date(sortedData[dataIndex].date).toDateString()
            );
            
            if (relevantAnnotations.length > 0) {
              return relevantAnnotations.map(ann => `⚠️ ${ann.label}`);
            }
            return [];
          }
        }
      }
    },
    scales: {
      x: {
        display: true,
        title: {
          display: true,
          text: 'Date'
        },
        grid: {
          display: true,
          drawOnChartArea: true,
        }
      },
      y: {
        type: 'linear' as const,
        display: true,
        position: 'left' as const,
        title: {
          display: true,
          text: 'eGFR (mL/min/1.73m²)'
        },
        min: 0,
        max: 120,
        grid: {
          display: true,
          drawOnChartArea: true,
        }
      },
      y1: {
        type: 'linear' as const,
        display: true,
        position: 'right' as const,
        title: {
          display: true,
          text: 'HbA1c (%)'
        },
        min: 4,
        max: 14,
        grid: {
          display: false,
          drawOnChartArea: false,
        },
      },
    },
  };

  return (
    <div className="relative w-full overflow-hidden">
      <div className="w-full h-full">
        <Line data={chartData} options={options} />
      </div>
      
      {/* Clinical Threshold Indicators */}
      <div className="mt-4 space-y-2">
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Critical Threshold Crossed</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span>Risk Score Change</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
            <span>Normal Range</span>
          </div>
        </div>
      </div>
    </div>
  );
}