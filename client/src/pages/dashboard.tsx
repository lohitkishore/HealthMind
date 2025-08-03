import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import DoctorView from "@/components/doctor-view";
import PatientView from "@/components/patient-view";
import { usePatient } from "@/context/patient-context";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Patient } from "@shared/schema";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<"doctor" | "patient">("doctor");
  const [isLoading, setIsLoading] = useState(false);
  const { selectedPatient, analysisData, setAnalysisData, setSelectedPatient } = usePatient();

  // Fetch all patients for the dashboard list
  const { data: patients = [], isLoading: patientsLoading } = useQuery({
    queryKey: ["/api/patients"],
  });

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
  }, [selectedPatient, patientHistory, setAnalysisData]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
              </svg>
              Dashboard
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!selectedPatient ? (
              <div className="text-center py-8">
                <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Patient Selected</h3>
                <p className="text-slate-600 mb-4">Please select a patient from the Upload Data page to view their analysis dashboard.</p>
                <a href="/upload" className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                  </svg>
                  Go to Upload Data
                </a>
              </div>
            ) : (
              <div>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-slate-900 mb-2">
                    Patient: {selectedPatient}
                  </h2>
                  <p className="text-slate-600">
                    View detailed analysis and risk assessment data for this patient.
                  </p>
                </div>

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

                {currentView === "doctor" ? (
                  <DoctorView
                    analysisData={analysisData}
                    isLoading={isLoading}
                    selectedPatient={selectedPatient}
                  />
                ) : (
                  <PatientView 
                    analysisData={analysisData} 
                    selectedPatient={selectedPatient}
                  />
                )}
              </div>
            )}
          </CardContent>
        </Card>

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
