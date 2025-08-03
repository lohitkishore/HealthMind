import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import PatientManagement from "@/components/patient-management";
import { usePatient } from "@/context/patient-context";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
              Upload/Edit Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-600 mb-6">
              Upload or edit medical data for analysis. You can manage patient information, upload lab data (CSV format) 
              and/or clinical notes (TXT format), or generate sample data for testing.
            </p>

            {/* Patient Selection with Enhanced Interface */}
            <div className="mb-6 p-6 bg-blue-50 rounded-lg border border-blue-200">
              <Label htmlFor="patient-select" className="text-lg font-semibold mb-4 block text-blue-900">
                Select Patient for Data Upload
              </Label>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label className="text-sm font-medium">Choose Existing Patient</Label>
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
                  <div className="flex items-center">
                    <div className="text-sm text-blue-700 font-medium px-4 py-2 bg-blue-100 rounded-md border border-blue-200">
                      Selected: {currentPatient}
                    </div>
                  </div>
                )}
              </div>
              
              {/* File Upload Section */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <Label htmlFor="lab-file" className="text-sm font-medium">Lab Data (CSV) - Recommended for Accuracy</Label>
                  <Input
                    id="lab-file"
                    type="file"
                    accept=".csv"
                    className="file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-xs text-slate-500">CSV file with lab results (provides most accurate analysis)</p>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="notes-file" className="text-sm font-medium">Clinical Notes (TXT)</Label>
                  <Input
                    id="notes-file" 
                    type="file"
                    accept=".txt"
                    className="file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                  <p className="text-xs text-slate-500">TXT file with clinical notes (can provide insights without lab data)</p>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="mt-6 flex gap-3">
                <Button 
                  className="bg-blue-600 hover:bg-blue-700 text-white"
                  disabled={!currentPatient}
                >
                  Add Patient & Analyze Data
                </Button>
                <Button 
                  variant="outline" 
                  className="border-green-600 text-green-700 hover:bg-green-50"
                  disabled={!currentPatient}
                >
                  Use Sample Data
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Patient Management Component for Editing */}
        {currentPatient && (
          <PatientManagement 
            onPatientSelect={handlePatientSelection}
            onAnalysisComplete={handleAnalysisComplete}
            selectedPatient={currentPatient}
            showPatientSelector={false}
            showEditMode={true}
          />
        )}
      </div>
    </div>
  );
}