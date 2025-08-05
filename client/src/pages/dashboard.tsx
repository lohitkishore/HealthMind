import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import DoctorView from "@/components/doctor-view";
import PatientView from "@/components/patient-view";
import EnhancedPatientHistory from "@/components/enhanced-patient-history";
import RealtimeAlerts from "@/components/realtime-alerts";
import PredictiveTimeline from "@/components/predictive-timeline";
import MedicationWarnings from "@/components/medication-warnings";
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
    console.log("Dashboard useEffect - selectedPatient:", selectedPatient);
    console.log("Dashboard useEffect - patientHistory:", patientHistory);
    
    if (selectedPatient && patientHistory && patientHistory.length > 0) {
      // Show the most recent analysis for the selected patient
      const latestAnalysis = patientHistory[patientHistory.length - 1];
      console.log("Dashboard useEffect - latestAnalysis:", latestAnalysis);
      setAnalysisData(latestAnalysis);
    } else if (!selectedPatient) {
      // Clear analysis data when no patient is selected
      setAnalysisData(null);
    }
  }, [selectedPatient, patientHistory, setAnalysisData]);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* View Toggle */}
        <div className="mb-6">
          <div className="flex items-center justify-center">
            <div className="bg-white rounded-lg p-1 shadow-sm border border-slate-200">
              <button
                onClick={() => setCurrentView("doctor")}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  currentView === "doctor"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Doctor View
              </button>
              <button
                onClick={() => setCurrentView("patient")}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
                  currentView === "patient"
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Patient View
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Patient List Panel */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                  </svg>
                  All Patients
                </CardTitle>
              </CardHeader>
              <CardContent>
                {patientsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading patients...</p>
                  </div>
                ) : patients.length === 0 ? (
                  <div className="text-center py-8">
                    <svg className="w-12 h-12 mx-auto text-slate-300 mb-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No Patients Yet</h3>
                    <p className="text-slate-600 mb-4">Create patients in the Upload Data section.</p>
                    <a href="/upload" className="inline-flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm">
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                      Add Patients
                    </a>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {patients.map((patient: Patient) => (
                      <div
                        key={patient.id}
                        onClick={() => setSelectedPatient(patient.name)}
                        className={`p-3 rounded-lg border cursor-pointer transition-all ${
                          selectedPatient === patient.name
                            ? "bg-blue-50 border-blue-300 shadow-sm"
                            : "bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-slate-900">{patient.name}</h4>
                            <p className="text-sm text-slate-500">
                              {patient.dateOfBirth ? `Born: ${patient.dateOfBirth}` : 'Date of birth not set'}
                            </p>
                          </div>
                          {selectedPatient === patient.name && (
                            <div className="text-blue-600">
                              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                              </svg>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Patient Details Panel */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 10a8 8 0 018-8v8h8a8 8 0 11-16 0z" />
                    <path d="M12 2.252A8.014 8.014 0 0117.748 8H12V2.252z" />
                  </svg>
                  {selectedPatient ? `${selectedPatient} - Analysis Dashboard` : 'Patient Dashboard'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedPatient ? (
                  <div className="text-center py-12">
                    <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                    <h3 className="text-lg font-medium text-slate-900 mb-2">Select a Patient</h3>
                    <p className="text-slate-600">Choose a patient from the list to view their analysis dashboard and medical data.</p>
                  </div>
                ) : (
                  <div>
                    {/* Quick Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                      <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-600 rounded-lg">
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-blue-600 font-medium">Analysis History</p>
                            <p className="text-lg font-bold text-blue-900">
                              {patientHistory ? patientHistory.length : 0} {patientHistory?.length === 1 ? 'Entry' : 'Entries'}
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="bg-gradient-to-r from-green-50 to-green-100 p-4 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-600 rounded-lg">
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-green-600 font-medium">Latest Analysis</p>
                            <p className="text-lg font-bold text-green-900">
                              {analysisData ? 'Available' : 'No Data'}
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-600 rounded-lg">
                            <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-sm text-purple-600 font-medium">Risk Level</p>
                            <p className="text-lg font-bold text-purple-900">
                              {analysisData?.riskScores ? 
                                Object.values(analysisData.riskScores).some((riskObj: any) => riskObj?.risk === 'HIGH') ? 'HIGH' :
                                Object.values(analysisData.riskScores).some((riskObj: any) => riskObj?.risk === 'MODERATE') ? 'MODERATE' : 'LOW'
                                : 'N/A'
                              }
                            </p>
                          </div>
                        </div>
                      </div>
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

                    {/* Critical Alerts Banner - Always at top for immediate attention */}
                    {analysisData && (
                      <div className="mb-6">
                        <RealtimeAlerts 
                          analysisData={analysisData}
                          selectedPatient={selectedPatient}
                        />
                      </div>
                    )}

                    <div className="space-y-6">
                      {currentView === "doctor" ? (
                        <>
                          <DoctorView
                            analysisData={analysisData}
                            isLoading={isLoading}
                            selectedPatient={selectedPatient}
                          />
                          <PredictiveTimeline 
                            analysisData={analysisData}
                            patientName={selectedPatient}
                          />
                          <MedicationWarnings 
                            analysisData={analysisData}
                            patientName={selectedPatient}
                          />
                          <EnhancedPatientHistory patientName={selectedPatient} />
                        </>
                      ) : (
                        <>
                          <PatientView 
                            analysisData={analysisData} 
                            selectedPatient={selectedPatient}
                          />
                          <EnhancedPatientHistory patientName={selectedPatient} />
                        </>
                      )}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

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
