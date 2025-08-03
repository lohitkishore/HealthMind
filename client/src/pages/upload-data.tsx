import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import PatientManagement from "@/components/patient-management";
import { usePatient } from "@/context/patient-context";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

export default function UploadData() {
  const { selectedPatient, setSelectedPatient, setAnalysisData } = usePatient();
  const [currentPatient, setCurrentPatient] = useState<string>("");

  // Get all patients for selection
  const { data: allPatients = [] } = useQuery({
    queryKey: ["/api/patients"],
  });

  // Sort patients alphabetically
  const sortedPatients = Array.isArray(allPatients) ? [...allPatients].sort((a: any, b: any) => a.name.localeCompare(b.name)) : [];

  const handleAnalysisComplete = (data: any) => {
    setAnalysisData(data);
  };

  const handlePatientSelection = (patientName: string) => {
    setCurrentPatient(patientName);
    setSelectedPatient(patientName);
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
            <p className="text-slate-600 mb-6">
              Upload medical data for analysis. You can upload lab data (CSV format) and/or clinical notes (TXT format) 
              for any patient. The system will analyze the data and generate risk assessments.
            </p>

            {/* Patient Selection for Upload */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <Label htmlFor="patient-select" className="text-base font-medium mb-3 block">
                Select Patient for Data Upload
              </Label>
              <div className="flex gap-3 items-end">
                <div className="flex-1">
                  <Select value={currentPatient} onValueChange={handlePatientSelection}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Choose a patient to add data for" />
                    </SelectTrigger>
                    <SelectContent>
                      {sortedPatients.map((patient: any) => (
                        <SelectItem key={patient.id} value={patient.name}>
                          {patient.name} {patient.age && `(Age: ${patient.age})`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {currentPatient && (
                  <div className="text-sm text-blue-700 font-medium px-3 py-2 bg-blue-100 rounded-md">
                    Adding data for: {currentPatient}
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <PatientManagement 
          onPatientSelect={setSelectedPatient}
          onAnalysisComplete={handleAnalysisComplete}
          selectedPatient={currentPatient || selectedPatient}
          showPatientSelector={false}
        />
      </div>
    </div>
  );
}