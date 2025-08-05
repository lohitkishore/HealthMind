import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Calculator, TrendingUp, TrendingDown } from "lucide-react";

interface InterventionImpactProps {
  riskScores: any;
  labData: any[];
}

export default function InterventionImpact({ riskScores, labData }: InterventionImpactProps) {
  const [interventions, setInterventions] = useState({
    bloodPressureReduction: 0,
    hbA1cImprovement: 0,
    weightLoss: 0,
    medicationCompliance: 100
  });

  const calculateImpact = () => {
    const latest = labData[labData.length - 1];
    if (!latest || !riskScores) return null;

    const impacts = {
      ckd: { original: riskScores.ckd?.score || 0, modified: riskScores.ckd?.score || 0 },
      diabetes: { original: riskScores.diabetes?.score || 0, modified: riskScores.diabetes?.score || 0 },
      liver: { original: riskScores.liver?.score || 0, modified: riskScores.liver?.score || 0 }
    };

    // Blood pressure reduction impact
    if (interventions.bloodPressureReduction > 0) {
      const reduction = interventions.bloodPressureReduction / 100;
      impacts.ckd.modified = Math.max(0, impacts.ckd.modified - (reduction * 0.25));
      impacts.diabetes.modified = Math.max(0, impacts.diabetes.modified - (reduction * 0.15));
    }

    // HbA1c improvement impact
    if (interventions.hbA1cImprovement > 0 && latest.hbA1c) {
      const improvement = interventions.hbA1cImprovement / 100;
      const currentHbA1c = latest.hbA1c;
      const newHbA1c = currentHbA1c * (1 - improvement);
      
      // Recalculate diabetes risk with improved HbA1c
      let diabetesReduction = 0;
      if (newHbA1c < 7.0 && currentHbA1c >= 7.0) diabetesReduction = 0.3;
      else if (newHbA1c < 8.0 && currentHbA1c >= 8.0) diabetesReduction = 0.2;
      else diabetesReduction = improvement * 0.4;
      
      impacts.diabetes.modified = Math.max(0, impacts.diabetes.modified - diabetesReduction);
      impacts.ckd.modified = Math.max(0, impacts.ckd.modified - (diabetesReduction * 0.5));
    }

    // Weight loss impact
    if (interventions.weightLoss > 0) {
      const weightReduction = interventions.weightLoss / 100;
      impacts.diabetes.modified = Math.max(0, impacts.diabetes.modified - (weightReduction * 0.2));
      impacts.liver.modified = Math.max(0, impacts.liver.modified - (weightReduction * 0.3));
      impacts.ckd.modified = Math.max(0, impacts.ckd.modified - (weightReduction * 0.1));
    }

    // Medication compliance impact
    if (interventions.medicationCompliance < 100) {
      const complianceReduction = (100 - interventions.medicationCompliance) / 100;
      impacts.diabetes.modified = Math.min(1, impacts.diabetes.modified + (complianceReduction * 0.2));
      impacts.ckd.modified = Math.min(1, impacts.ckd.modified + (complianceReduction * 0.15));
    }

    return impacts;
  };

  const impacts = calculateImpact();

  const getRiskLevel = (score: number): string => {
    if (score >= 0.65) return 'HIGH';
    if (score >= 0.35) return 'MODERATE';
    return 'LOW';
  };

  const getRiskColor = (level: string): string => {
    switch (level) {
      case 'HIGH': return 'text-red-600 bg-red-50 border-red-200';
      case 'MODERATE': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'LOW': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Calculator className="h-5 w-5" />
          Intervention Impact Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="text-sm text-gray-600">
          Adjust intervention parameters to see potential impact on risk scores
        </div>

        {/* Intervention Controls */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Blood Pressure Reduction (%)</label>
              <Slider
                value={[interventions.bloodPressureReduction]}
                onValueChange={([value]) => setInterventions(prev => ({ ...prev, bloodPressureReduction: value }))}
                max={30}
                step={5}
                className="mt-2"
              />
              <div className="text-xs text-gray-500 mt-1">{interventions.bloodPressureReduction}% reduction</div>
            </div>

            <div>
              <label className="text-sm font-medium">HbA1c Improvement (%)</label>
              <Slider
                value={[interventions.hbA1cImprovement]}
                onValueChange={([value]) => setInterventions(prev => ({ ...prev, hbA1cImprovement: value }))}
                max={40}
                step={5}
                className="mt-2"
              />
              <div className="text-xs text-gray-500 mt-1">{interventions.hbA1cImprovement}% improvement</div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Weight Loss (%)</label>
              <Slider
                value={[interventions.weightLoss]}
                onValueChange={([value]) => setInterventions(prev => ({ ...prev, weightLoss: value }))}
                max={20}
                step={2}
                className="mt-2"
              />
              <div className="text-xs text-gray-500 mt-1">{interventions.weightLoss}% weight reduction</div>
            </div>

            <div>
              <label className="text-sm font-medium">Medication Compliance (%)</label>
              <Slider
                value={[interventions.medicationCompliance]}
                onValueChange={([value]) => setInterventions(prev => ({ ...prev, medicationCompliance: value }))}
                min={50}
                max={100}
                step={5}
                className="mt-2"
              />
              <div className="text-xs text-gray-500 mt-1">{interventions.medicationCompliance}% compliance</div>
            </div>
          </div>
        </div>

        {/* Impact Results */}
        {impacts && (
          <div className="space-y-4">
            <h4 className="font-medium">Projected Risk Changes</h4>
            
            {['ckd', 'diabetes', 'liver'].map(condition => {
              const impact = impacts[condition as keyof typeof impacts];
              const originalLevel = getRiskLevel(impact.original);
              const modifiedLevel = getRiskLevel(impact.modified);
              const change = impact.modified - impact.original;
              
              return (
                <div key={condition} className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h5 className="font-medium capitalize">
                      {condition === 'ckd' ? 'Chronic Kidney Disease' : condition}
                    </h5>
                    <div className="flex items-center gap-2">
                      {change < -0.05 ? (
                        <TrendingDown className="h-4 w-4 text-green-600" />
                      ) : change > 0.05 ? (
                        <TrendingUp className="h-4 w-4 text-red-600" />
                      ) : null}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <Badge className={`${getRiskColor(originalLevel)}`}>
                        {originalLevel}
                      </Badge>
                      <div className="text-xs text-gray-500 mt-1">Current</div>
                    </div>
                    
                    <div className="text-2xl text-gray-400">→</div>
                    
                    <div className="text-center">
                      <Badge className={`${getRiskColor(modifiedLevel)}`}>
                        {modifiedLevel}
                      </Badge>
                      <div className="text-xs text-gray-500 mt-1">Projected</div>
                    </div>
                    
                    <div className="text-center ml-auto">
                      <div className={`text-lg font-semibold ${change < 0 ? 'text-green-600' : change > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                        {change > 0 ? '+' : ''}{(change * 100).toFixed(1)}%
                      </div>
                      <div className="text-xs text-gray-500">Change</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
          <p className="text-sm text-blue-800">
            <strong>Note:</strong> These projections are estimates based on clinical research. 
            Actual outcomes may vary depending on individual patient factors and intervention effectiveness.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}