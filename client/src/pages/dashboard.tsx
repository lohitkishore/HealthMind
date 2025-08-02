import { useState } from "react";
import Navbar from "@/components/navbar";
import DoctorView from "@/components/doctor-view";
import PatientView from "@/components/patient-view";
import { Card, CardContent } from "@/components/ui/card";

export default function Dashboard() {
  const [currentView, setCurrentView] = useState<"doctor" | "patient">("doctor");
  const [analysisData, setAnalysisData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);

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
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* View Toggle Tabs */}
        <div className="flex bg-white rounded-lg p-1 shadow-sm mb-6 w-fit">
          <button
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              currentView === "doctor"
                ? "bg-primary text-white"
                : "text-gray-600 hover:text-primary"
            }`}
            onClick={() => setCurrentView("doctor")}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Doctor View
          </button>
          <button
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
              currentView === "patient"
                ? "bg-primary text-white"
                : "text-gray-600 hover:text-primary"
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
            onAnalysisComplete={handleAnalysisComplete}
            onAnalysisStart={handleAnalysisStart}
            onAnalysisEnd={handleAnalysisEnd}
          />
        ) : (
          <PatientView analysisData={analysisData} />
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
