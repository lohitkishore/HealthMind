import Navbar from "@/components/navbar";
import PatientManagement from "@/components/patient-management";
import { usePatient } from "@/context/patient-context";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function UploadData() {
  const { selectedPatient, setSelectedPatient, setAnalysisData } = usePatient();

  const handleAnalysisComplete = (data: any) => {
    setAnalysisData(data);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
              Upload Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-4">
              Upload medical data for analysis. You can upload lab data (CSV format) and/or clinical notes (TXT format) 
              for any patient. The system will analyze the data and generate risk assessments.
            </p>
          </CardContent>
        </Card>

        <PatientManagement 
          onPatientSelect={setSelectedPatient}
          onAnalysisComplete={handleAnalysisComplete}
          selectedPatient={selectedPatient}
        />
      </div>
    </div>
  );
}