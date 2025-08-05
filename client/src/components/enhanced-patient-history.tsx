import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { ChevronDown, ChevronRight, TrendingUp, TrendingDown, Activity, FileText, Calendar } from "lucide-react";

interface AnalysisResult {
  id: string;
  patientName: string;
  labData: any[];
  clinicalNotes: string;
  riskScores: {
    ckd: { risk: string; score: number };
    diabetes: { risk: string; score: number };
    liver: { risk: string; score: number };
  };
  aiAnalysis: {
    symptoms: string[];
    riskFactors: string[];
    clinicalReasoning: string;
  };
  recommendations: string[];
  createdAt: string;
}

interface EnhancedPatientHistoryProps {
  patientName: string;
}

export default function EnhancedPatientHistory({ patientName }: EnhancedPatientHistoryProps) {
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());

  const { data: history = [], isLoading } = useQuery({
    queryKey: ["/api/patients/name", patientName, "history"],
    enabled: !!patientName,
  });

  const toggleEntry = (id: string) => {
    const newExpanded = new Set(expandedEntries);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedEntries(newExpanded);
  };

  const getRiskTrend = (currentScore: number, previousScore?: number) => {
    if (!previousScore) return null;
    const diff = currentScore - previousScore;
    if (Math.abs(diff) < 0.05) return "stable";
    return diff > 0 ? "increased" : "decreased";
  };

  const getRiskColor = (risk: string) => {
    if (!risk) return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    switch (risk.toLowerCase()) {
      case "high": return "bg-red-50 text-red-800 border border-red-200 dark:bg-red-900/20 dark:text-red-300 dark:border-red-800";
      case "moderate": return "bg-yellow-50 text-yellow-800 border border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-800";
      case "low": return "bg-green-50 text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Medical History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">Loading medical history...</div>
        </CardContent>
      </Card>
    );
  }

  const typedPatientHistory = Array.isArray(history) ? history : [];
  
  if (!typedPatientHistory.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            Medical History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            No medical history available for this patient.
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5" />
          Medical History ({typedPatientHistory.length} entries)
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {typedPatientHistory.map((entry: AnalysisResult, index: number) => {
          const isExpanded = expandedEntries.has(entry.id);
          const previousEntry = typedPatientHistory[index + 1];
          
          return (
            <div key={entry.id} className="border rounded-lg bg-slate-50 dark:bg-slate-800">
              <Collapsible>
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between p-4 h-auto"
                    onClick={() => toggleEntry(entry.id)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">Test Result #{typedPatientHistory.length - index}</span>
                      </div>
                      
                      <div className="flex gap-2">
                        <Badge className={getRiskColor(entry.riskScores?.ckd?.risk || "Unknown")}>
                          CKD: {entry.riskScores?.ckd?.risk || "Unknown"}
                        </Badge>
                        <Badge className={getRiskColor(entry.riskScores?.diabetes?.risk || "Unknown")}>
                          Diabetes: {entry.riskScores?.diabetes?.risk || "Unknown"}
                        </Badge>
                        <Badge className={getRiskColor(entry.riskScores?.liver?.risk || "Unknown")}>
                          Liver: {entry.riskScores?.liver?.risk || "Unknown"}
                        </Badge>
                      </div>
                      
                      {previousEntry && entry.riskScores?.ckd?.score && previousEntry.riskScores?.ckd?.score && (
                        <div className="flex gap-1">
                          {getRiskTrend(entry.riskScores.ckd.score, previousEntry.riskScores.ckd.score) === "increased" && (
                            <TrendingUp className="h-4 w-4 text-red-500" />
                          )}
                          {getRiskTrend(entry.riskScores.ckd.score, previousEntry.riskScores.ckd.score) === "decreased" && (
                            <TrendingDown className="h-4 w-4 text-green-500" />
                          )}
                        </div>
                      )}
                    </div>
                    
                    {isExpanded ? (
                      <ChevronDown className="h-4 w-4" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                  </Button>
                </CollapsibleTrigger>
                
                <CollapsibleContent className="px-4 pb-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Lab Results */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4" />
                        Lab Results
                      </h4>
                      <div className="space-y-2 text-sm">
                        {entry.labData.map((lab, labIndex) => (
                          <div key={labIndex} className="bg-white dark:bg-slate-700 p-3 rounded border">
                            <div className="grid grid-cols-2 gap-2">
                              <div><strong>Date:</strong> {lab.date}</div>
                              <div><strong>eGFR:</strong> {lab.eGFR}</div>
                              <div><strong>Creatinine:</strong> {lab.creatinine}</div>
                              <div><strong>HbA1c:</strong> {lab.hbA1c}%</div>
                              <div><strong>ALT:</strong> {lab.alt}</div>
                              <div><strong>BP:</strong> {lab.bloodPressure}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    {/* Clinical Notes & Analysis */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Clinical Analysis
                      </h4>
                      
                      {/* AI Analysis Summary */}
                      <div className="bg-blue-50 dark:bg-blue-900/20 p-3 rounded mb-3">
                        <h5 className="font-medium text-blue-800 dark:text-blue-300 mb-2">AI Assessment</h5>
                        <div className="text-sm space-y-1">
                          {entry.aiAnalysis?.symptoms && Array.isArray(entry.aiAnalysis.symptoms) && entry.aiAnalysis.symptoms.length > 0 && (
                            <div><strong>Symptoms:</strong> {entry.aiAnalysis.symptoms.join(", ")}</div>
                          )}
                          {entry.aiAnalysis?.riskFactors && Array.isArray(entry.aiAnalysis.riskFactors) && entry.aiAnalysis.riskFactors.length > 0 && (
                            <div><strong>Risk Factors:</strong> {entry.aiAnalysis.riskFactors.join(", ")}</div>
                          )}
                        </div>
                      </div>
                      
                      {/* Recommendations */}
                      <div className="bg-green-50 dark:bg-green-900/20 p-3 rounded mb-3">
                        <h5 className="font-medium text-green-800 dark:text-green-300 mb-2">Recommendations</h5>
                        <ul className="text-sm space-y-1">
                          {Array.isArray(entry.recommendations) && entry.recommendations.map((rec, recIndex) => (
                            <li key={recIndex} className="flex items-start gap-2">
                              <span className="text-green-600 dark:text-green-400">•</span>
                              {typeof rec === 'string' ? rec : (rec as any)?.title || (rec as any)?.description || 'Clinical recommendation'}
                            </li>
                          ))}
                        </ul>
                      </div>
                      
                      {/* Risk Score Details */}
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                        <h5 className="font-medium mb-2">Risk Scores</h5>
                        <div className="text-sm grid grid-cols-3 gap-2">
                          <div className="text-center">
                            <div className="font-medium">CKD</div>
                            <div className={`px-2 py-1 rounded text-xs ${getRiskColor(entry.riskScores?.ckd?.risk || "Unknown")}`}>
                              {entry.riskScores?.ckd?.score ? (entry.riskScores.ckd.score * 100).toFixed(1) + "%" : "N/A"}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium">Diabetes</div>
                            <div className={`px-2 py-1 rounded text-xs ${getRiskColor(entry.riskScores?.diabetes?.risk || "Unknown")}`}>
                              {entry.riskScores?.diabetes?.score ? (entry.riskScores.diabetes.score * 100).toFixed(1) + "%" : "N/A"}
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium">Liver</div>
                            <div className={`px-2 py-1 rounded text-xs ${getRiskColor(entry.riskScores?.liver?.risk || "Unknown")}`}>
                              {entry.riskScores?.liver?.score ? (entry.riskScores.liver.score * 100).toFixed(1) + "%" : "N/A"}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* Clinical Notes Excerpt */}
                  {entry.clinicalNotes && (
                    <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-800 rounded">
                      <h5 className="font-medium mb-2">Clinical Notes (Excerpt)</h5>
                      <div className="text-sm text-gray-700 dark:text-gray-300 font-mono">
                        {entry.clinicalNotes.split('\n').slice(0, 8).join('\n')}
                        {entry.clinicalNotes.split('\n').length > 8 && "\n... (click to view full notes)"}
                      </div>
                    </div>
                  )}
                </CollapsibleContent>
              </Collapsible>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}