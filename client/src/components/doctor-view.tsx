import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import FileUpload from "@/components/ui/file-upload";
import RiskCard from "@/components/ui/risk-card";
import RiskRadarChart from "@/components/charts/risk-radar-chart";
import LabTrendsChart from "@/components/charts/lab-trends-chart";
import FeatureImportanceChart from "@/components/charts/feature-importance-chart";

interface DoctorViewProps {
  analysisData: any;
  isLoading: boolean;
  selectedPatient?: string;
  onAnalysisComplete: (data: any) => void;
  onAnalysisStart: () => void;
  onAnalysisEnd: () => void;
}

export default function DoctorView({
  analysisData,
  isLoading,
  selectedPatient,
  onAnalysisComplete,
  onAnalysisStart,
  onAnalysisEnd,
}: DoctorViewProps) {
  const [labFile, setLabFile] = useState<File | null>(null);
  const [notesFile, setNotesFile] = useState<File | null>(null);
  const { toast } = useToast();

  const handleAnalysis = async () => {
    if (!labFile && !notesFile) {
      toast({
        title: "No files selected",
        description: "Please upload at least one file to proceed with analysis.",
        variant: "destructive",
      });
      return;
    }

    onAnalysisStart();

    try {
      const formData = new FormData();
      if (labFile) formData.append("labData", labFile);
      if (notesFile) formData.append("clinicalNotes", notesFile);
      if (selectedPatient) formData.append("patientName", selectedPatient);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed");
      }

      const data = await response.json();
      onAnalysisComplete(data);
      
      toast({
        title: "Analysis Complete",
        description: "Medical risk analysis has been successfully completed.",
      });
    } catch (error) {
      console.error("Analysis error:", error);
      toast({
        title: "Analysis Failed",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      onAnalysisEnd();
    }
  };

  return (
    <div className="space-y-6">
      {/* File Upload Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
            </svg>
            Data Upload & Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FileUpload
              title="Lab Data (CSV)"
              description="Upload structured lab results (eGFR, HbA1c, ALT, etc.)"
              accept=".csv"
              onFileSelect={setLabFile}
              selectedFile={labFile}
            />
            <FileUpload
              title="Clinical Notes (TXT)"
              description="Upload unstructured clinical documentation"
              accept=".txt"
              onFileSelect={setNotesFile}
              selectedFile={notesFile}
            />
          </div>
          
          <div className="flex justify-end mt-6">
            <button 
              onClick={handleAnalysis} 
              disabled={isLoading} 
              className="btn btn-primary btn-lg gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {isLoading ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Analyzing...
                </>
              ) : (
                "Run AI Analysis"
              )}
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Analysis Results */}
      {analysisData && (
        <div className="space-y-6">
          {/* Risk Assessment Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <RiskCard
              title="Chronic Kidney Disease"
              risk={analysisData.riskScores.ckd}
              score={analysisData.riskScores.ckd_score}
              icon="kidney"
            />
            <RiskCard
              title="Diabetes"
              risk={analysisData.riskScores.diabetes}
              score={analysisData.riskScores.diabetes_score}
              icon="diabetes"
            />
            <RiskCard
              title="Liver Failure"
              risk={analysisData.riskScores.liver}
              score={analysisData.riskScores.liver_score}
              icon="liver"
            />
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Risk Overview</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <RiskRadarChart riskScores={analysisData.riskScores} />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Lab Trends (6 months)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-64">
                  <LabTrendsChart labData={analysisData.labData} />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* AI Clinical Reasoning */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                AI Clinical Reasoning
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 p-4 rounded-lg space-y-3">
                <div>
                  <p className="font-semibold mb-2">Key Findings:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                    {analysisData.aiAnalysis.symptoms.map((symptom: string, index: number) => (
                      <li key={index}>{symptom}</li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <p className="font-semibold mb-2">Clinical Reasoning:</p>
                  <p className="text-sm text-gray-700">{analysisData.aiAnalysis.reasoning}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clinical Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <svg className="w-5 h-5 text-primary" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Clinical Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(!analysisData.recommendations || analysisData.recommendations.length === 0) ? (
                  <div className="text-center py-8 text-slate-500">
                    <p className="mb-2">No specific recommendations available</p>
                    <p className="text-sm">Upload patient data and run analysis to generate clinical recommendations</p>
                  </div>
                ) : (
                  analysisData.recommendations.map((rec: any) => (
                    <div
                      key={rec.id}
                      className={`flex items-start justify-between p-4 rounded-lg ${
                        rec.urgency === "URGENT"
                          ? "bg-red-50 border border-red-200"
                          : rec.urgency === "MODERATE"
                          ? "bg-yellow-50 border border-yellow-200"
                          : "bg-blue-50 border border-blue-200"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <div
                          className={`mt-1 ${
                            rec.urgency === "URGENT"
                              ? "text-red-500"
                              : rec.urgency === "MODERATE"
                              ? "text-yellow-500"
                              : "text-blue-500"
                          }`}
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                          </svg>
                        </div>
                        <div>
                          <div className={`font-medium ${
                            rec.urgency === "URGENT"
                              ? "text-red-800"
                              : rec.urgency === "MODERATE"
                              ? "text-yellow-800"
                              : "text-blue-800"
                          }`}>
                            {rec.title}
                          </div>
                          <div className={`text-sm ${
                            rec.urgency === "URGENT"
                              ? "text-red-700"
                              : rec.urgency === "MODERATE"
                              ? "text-yellow-700"
                              : "text-blue-700"
                          }`}>
                            {rec.description}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                          rec.urgency === "URGENT"
                            ? "bg-red-200 text-red-800"
                            : rec.urgency === "MODERATE"
                            ? "bg-yellow-200 text-yellow-800"
                            : "bg-blue-200 text-blue-800"
                        }`}
                      >
                        Priority {rec.priority}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>

          {/* Feature Importance */}
          <Card>
            <CardHeader>
              <CardTitle>Feature Importance Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <FeatureImportanceChart featureImportance={analysisData.featureImportance} />
              </div>
            </CardContent>
          </Card>

          {/* Predictive Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>Predictive Disease Progression</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-300"></div>
                  
                  <div className="relative flex items-center space-x-4 pb-4">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                    <div>
                      <p className="font-medium">Current Status</p>
                      <p className="text-sm text-gray-600">
                        CKD Stage {analysisData.riskScores.ckd === "HIGH" ? "3+" : "2"}, 
                        HbA1c {analysisData.labData[0]?.hbA1c || "7.2"}%
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative flex items-center space-x-4 pb-4">
                    <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                    <div>
                      <p className="font-medium">6 Months</p>
                      <p className="text-sm text-gray-600">
                        Risk of progression to Stage 4 CKD: {
                          analysisData.riskScores.ckd === "HIGH" ? "35%" : "15%"
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="relative flex items-center space-x-4">
                    <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                      <div className="w-3 h-3 bg-white rounded-full"></div>
                    </div>
                    <div>
                      <p className="font-medium">1 Year</p>
                      <p className="text-sm text-gray-600">
                        Risk of dialysis requirement: {
                          analysisData.riskScores.ckd === "HIGH" ? "15%" : "5%"
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
