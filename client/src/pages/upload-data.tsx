import Navbar from "@/components/navbar";
import PatientManagement from "@/components/patient-management";
import { usePatient } from "@/context/patient-context";

export default function UploadData() {
  const { setSelectedPatient, setAnalysisData } = usePatient();

  const handleAnalysisComplete = (data: any) => {
    setAnalysisData(data);
  };

  const handlePatientSelection = (patientName: string) => {
    setSelectedPatient(patientName);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <PatientManagement 
          onPatientSelect={handlePatientSelection}
          onAnalysisComplete={handleAnalysisComplete}
          showPatientSelector={false}
          showEditMode={true}
          enableNavigation={true}
        />
      </div>
    </div>
  );
}