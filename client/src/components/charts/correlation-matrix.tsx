import { useMemo } from 'react';

interface CorrelationMatrixProps {
  labData: any[];
}

export default function CorrelationMatrix({ labData }: CorrelationMatrixProps) {
  const correlationData = useMemo(() => {
    if (!labData || labData.length < 2) return null;

    const metrics = ['eGFR', 'creatinine', 'hbA1c', 'alt'];
    const matrix: { [key: string]: { [key: string]: number } } = {};

    // Calculate correlations between lab values
    metrics.forEach(metric1 => {
      matrix[metric1] = {};
      metrics.forEach(metric2 => {
        const values1 = labData.map(d => d[metric1]).filter(v => v != null);
        const values2 = labData.map(d => d[metric2]).filter(v => v != null);
        
        if (values1.length < 2 || values2.length < 2) {
          matrix[metric1][metric2] = 0;
          return;
        }

        // Simple correlation calculation
        const mean1 = values1.reduce((a, b) => a + b, 0) / values1.length;
        const mean2 = values2.reduce((a, b) => a + b, 0) / values2.length;
        
        let numerator = 0;
        let denom1 = 0;
        let denom2 = 0;
        
        for (let i = 0; i < Math.min(values1.length, values2.length); i++) {
          const diff1 = values1[i] - mean1;
          const diff2 = values2[i] - mean2;
          numerator += diff1 * diff2;
          denom1 += diff1 * diff1;
          denom2 += diff2 * diff2;
        }
        
        const correlation = numerator / Math.sqrt(denom1 * denom2);
        matrix[metric1][metric2] = isNaN(correlation) ? 0 : correlation;
      });
    });

    return { metrics, matrix };
  }, [labData]);

  if (!correlationData) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Insufficient data for correlation analysis
      </div>
    );
  }

  const getCorrelationColor = (value: number): string => {
    const abs = Math.abs(value);
    if (abs >= 0.7) return value > 0 ? 'bg-green-600' : 'bg-red-600';
    if (abs >= 0.5) return value > 0 ? 'bg-green-400' : 'bg-red-400';
    if (abs >= 0.3) return value > 0 ? 'bg-green-200' : 'bg-red-200';
    return 'bg-gray-100';
  };

  const getTextColor = (value: number): string => {
    const abs = Math.abs(value);
    return abs >= 0.5 ? 'text-white' : 'text-gray-700';
  };

  return (
    <div className="space-y-4">
      <div className="text-center">
        <p className="text-sm text-gray-600">Shows relationships between key biomarkers</p>
      </div>
      
      <div className="overflow-x-auto">
        <div className="inline-block min-w-full">
          <table className="w-full text-sm border-separate border-spacing-1">
            <thead>
            <tr>
              <th className="p-3"></th>
              {correlationData.metrics.map(metric => (
                <th key={metric} className="p-3 font-medium text-center bg-gray-50 rounded min-w-[60px] text-xs">
                  {metric.toUpperCase()}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {correlationData.metrics.map((metric1, rowIndex) => (
              <tr key={metric1} className={rowIndex > 0 ? 'border-t' : ''}>
                <td className="p-3 font-medium bg-gray-50 rounded min-w-[80px] text-xs">
                  {metric1.toUpperCase()}
                </td>
                {correlationData.metrics.map(metric2 => (
                  <td
                    key={`${metric1}-${metric2}`}
                    className={`p-3 text-center rounded min-w-[60px] text-xs font-semibold ${getCorrelationColor(correlationData.matrix[metric1][metric2])} ${getTextColor(correlationData.matrix[metric1][metric2])}`}
                  >
                    {correlationData.matrix[metric1][metric2].toFixed(2)}
                  </td>
                ))}
              </tr>
            ))}
            </tbody>
          </table>
        </div>
      </div>
      
      {/* Legend */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-600 rounded flex-shrink-0"></div>
          <span className="whitespace-nowrap">Strong Positive</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-200 rounded flex-shrink-0"></div>
          <span className="whitespace-nowrap">Weak Positive</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-gray-100 rounded border flex-shrink-0"></div>
          <span className="whitespace-nowrap">No Correlation</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-red-200 rounded flex-shrink-0"></div>
          <span className="whitespace-nowrap">Weak Negative</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-red-600 rounded flex-shrink-0"></div>
          <span className="whitespace-nowrap">Strong Negative</span>
        </div>
      </div>
    </div>
  );
}