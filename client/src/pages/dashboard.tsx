import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import DoctorView from "@/components/doctor-view";
import PatientView from "@/components/patient-view";
import PatientManagement from "@/components/patient-management";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<"doctor" | "patient">("doctor");
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<string>("");

  // Fetch patient-specific analysis history when a patient is selected
  const { data: patientHistory } = useQuery({
    queryKey: ["/api/patients/name", selectedPatient, "history"],
    enabled: !!selectedPatient,
  });

  // Update analysis data when patient selection changes or new analysis is completed
  useEffect(() => {
    if (selectedPatient && patientHistory && patientHistory.length > 0) {
      // Show the most recent analysis for the selected patient
      const latestAnalysis = patientHistory[patientHistory.length - 1];
      setAnalysisData(latestAnalysis);
    } else if (!selectedPatient) {
      // Clear analysis data when no patient is selected
      setAnalysisData(null);
    }
  }, [selectedPatient, patientHistory]);

  const handleAnalysisComplete = (data: any) => {
    setAnalysisData(data);
  };

  const handleAnalysisStart = () => {
    setIsLoading(true);
  };

  const handleAnalysisEnd = () => {
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* View Toggle Tabs */}
        <div className="tabs tabs-boxed mb-6 w-fit bg-white p-1 shadow-sm">
          <button
            className={`tab tab-lg flex items-center gap-2 ${
              currentView === "doctor" ? "tab-active" : ""
            }`}
            onClick={() => setCurrentView("doctor")}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Doctor View
          </button>
          <button
            className={`tab tab-lg flex items-center gap-2 ${
              currentView === "patient" ? "tab-active" : ""
            }`}
            onClick={() => setCurrentView("patient")}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Patient View
          </button>
        </div>

        {/* Patient Management */}
        <PatientManagement 
          onPatientSelect={setSelectedPatient}
          onAnalysisComplete={handleAnalysisComplete}
          selectedPatient={selectedPatient}
        />

        {currentView === "doctor" ? (
          <DoctorView
            analysisData={analysisData}
            isLoading={isLoading}
            selectedPatient={selectedPatient}
            onAnalysisComplete={handleAnalysisComplete}
            onAnalysisStart={handleAnalysisStart}
            onAnalysisEnd={handleAnalysisEnd}
          />
        ) : (
          <PatientView 
            analysisData={analysisData} 
            selectedPatient={selectedPatient}
          />
        )}

        {/* Loading Modal */}
        {isLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <Card className="w-full max-w-md mx-4">
              <CardContent className="pt-6">
                <div className="flex flex-col items-center space-y-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                  <h3 className="font-bold text-lg">Analyzing Your Data</h3>
                  <p className="text-gray-600 text-center">Our AI is processing your medical information...</p>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
