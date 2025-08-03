import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface Patient {
  id: number;
  name: string;
  dateOfBirth?: string;
  gender?: string;
  medicalRecordNumber?: string;
  createdAt: string;
}

interface PatientManagementProps {
  onPatientSelect: (patientName: string) => void;
  onAnalysisComplete?: (analysisData: any) => void;
  selectedPatient?: string;
  showPatientSelector?: boolean;
  showEditMode?: boolean;
}

export default function PatientManagement({ onPatientSelect, onAnalysisComplete, selectedPatient, showPatientSelector = true, showEditMode = false }: PatientManagementProps) {
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientAge, setNewPatientAge] = useState("");
  const [newPatientGeneticPredispositions, setNewPatientGeneticPredispositions] = useState<string[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [labFile, setLabFile] = useState<File | null>(null);
  const [notesFile, setNotesFile] = useState<File | null>(null);
  const [labDataMonth, setLabDataMonth] = useState("");
  const [labDataYear, setLabDataYear] = useState("");
  const [clinicalNotesMonth, setClinicalNotesMonth] = useState("");
  const [clinicalNotesYear, setClinicalNotesYear] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: patients = [], isLoading } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const createPatientMutation = useMutation({
    mutationFn: async (patientData: { name: string; age?: number; geneticPredispositions?: string[] }) => {
      const response = await apiRequest("POST", "/api/patients", patientData);
      return await response.json();
    },
    onSuccess: (newPatient) => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      onPatientSelect(newPatient.name);
      setNewPatientName("");
      setNewPatientAge("");
      setNewPatientGeneticPredispositions([]);
      setShowAddForm(false);
      toast({
        title: "Patient Created",
        description: `${newPatient.name} has been added to the system.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create patient",
        variant: "destructive",
      });
    },
  });

  const handleCreatePatient = () => {
    if (!newPatientName.trim()) {
      toast({
        title: "Invalid Input",
        description: "Please enter a patient name.",
        variant: "destructive",
      });
      return;
    }

    const age = newPatientAge ? parseInt(newPatientAge) : undefined;
    if (newPatientAge && (isNaN(age!) || age! < 18 || age! > 120)) {
      toast({
        title: "Invalid Age",
        description: "Please enter a valid age between 18 and 120.",
        variant: "destructive",
      });
      return;
    }

    createPatientMutation.mutate({ 
      name: newPatientName.trim(),
      age: age,
      geneticPredispositions: newPatientGeneticPredispositions
    });
  };

  const handleGeneticPredispositionChange = (predisposition: string, checked: boolean) => {
    if (checked) {
      setNewPatientGeneticPredispositions(prev => [...prev, predisposition]);
    } else {
      setNewPatientGeneticPredispositions(prev => prev.filter(p => p !== predisposition));
    }
  };

  const handleCreatePatientWithData = async () => {
    if (!newPatientName.trim()) {
      toast({
        title: "Invalid Input",
        description: "Please enter a patient name.",
        variant: "destructive",
      });
      return;
    }

    try {
      // First create the patient
      const patientData = {
        name: newPatientName.trim(),
        age: newPatientAge ? parseInt(newPatientAge) : undefined,
        geneticPredispositions: newPatientGeneticPredispositions
      };
      const patientResponse = await apiRequest("POST", "/api/patients", patientData);
      const newPatient = await patientResponse.json();

      // If files are provided, upload and analyze them
      if (labFile || notesFile) {
        const formData = new FormData();
        formData.append("patientName", newPatient.name);
        
        if (labFile) {
          formData.append("labData", labFile);
          if (labDataMonth && labDataYear) {
            formData.append("labDataDate", `${labDataYear}-${labDataMonth}`);
          }
        }
        if (notesFile) {
          formData.append("clinicalNotes", notesFile);
          if (clinicalNotesMonth && clinicalNotesYear) {
            formData.append("clinicalNotesDate", `${clinicalNotesYear}-${clinicalNotesMonth}`);
          }
        }

        const analysisResponse = await fetch("/api/analyze", {
          method: "POST",
          body: formData,
        });

        if (!analysisResponse.ok) {
          throw new Error("Analysis failed");
        }

        const analysisData = await analysisResponse.json();
        
        // Trigger analysis completion callback
        if (onAnalysisComplete) {
          onAnalysisComplete(analysisData);
        }

        toast({
          title: "Patient Created & Data Analyzed",
          description: `${newPatient.name} has been added and their data has been analyzed.`,
        });
      } else {
        toast({
          title: "Patient Created",
          description: `${newPatient.name} has been added to the system.`,
        });
      }

      // Clean up and refresh
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/patients/name", newPatient.name, "history"] });
      onPatientSelect(newPatient.name);
      setNewPatientName("");
      setNewPatientAge("");
      setNewPatientGeneticPredispositions([]);
      setLabFile(null);
      setNotesFile(null);
      setLabDataMonth("");
      setLabDataYear("");
      setClinicalNotesMonth("");
      setClinicalNotesYear("");
      setShowAddForm(false);

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create patient or analyze data",
        variant: "destructive",
      });
    }
  };

  const generateSampleData = async () => {
    try {
      const response = await apiRequest("POST", "/api/generate-sample", {});
      const data = await response.json();
      
      onPatientSelect(data.patientName);
      
      // Trigger analysis completion with the generated data
      if (onAnalysisComplete && data.analysisResult) {
        onAnalysisComplete(data.analysisResult);
      }
      
      // Refresh patient list and patient history
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/patients/name", data.patientName, "history"] });
      
      toast({
        title: "Sample Data Generated & Analyzed",
        description: `Generated realistic data and completed analysis for ${data.patientName}`,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to generate sample data",
        variant: "destructive",
      });
    }
  };

  const deletePatientMutation = useMutation({
    mutationFn: async (patientId: number) => {
      const response = await apiRequest("DELETE", `/api/patients/${patientId}`, {});
      return response.json();
    },
    onSuccess: (data, patientId) => {
      // Refresh patient list
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      
      // If the deleted patient was selected, clear selection
      const deletedPatient = patients.find((p: Patient) => p.id === patientId);
      if (deletedPatient && selectedPatient === deletedPatient.name) {
        onPatientSelect("");
      }
      
      toast({
        title: "Patient Deleted",
        description: "Patient and all associated data have been removed.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to delete patient",
        variant: "destructive",
      });
    },
  });

  const handleDeletePatient = (patientId: number, patientName: string) => {
    if (window.confirm(`Are you sure you want to delete ${patientName}? This will also delete all their analysis results. This action cannot be undone.`)) {
      deletePatientMutation.mutate(patientId);
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Patient Management
          </span>
          <Button 
            onClick={() => setShowAddForm(!showAddForm)}
            size="sm"
            className="bg-blue-600 hover:bg-blue-700"
          >
            <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
            </svg>
            Add Patient
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {showAddForm && (
          <div className="mb-4 p-4 border border-slate-200 rounded-lg bg-slate-50">
            <h3 className="text-lg font-medium mb-4">Add New Patient</h3>
            
            {/* Patient Demographics Section */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div>
                <Label htmlFor="patientName">Patient Name</Label>
                <Input
                  id="patientName"
                  type="text"
                  value={newPatientName}
                  onChange={(e) => setNewPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="patientAge">Age (18-120)</Label>
                <Input
                  id="patientAge"
                  type="number"
                  min="18"
                  max="120"
                  value={newPatientAge}
                  onChange={(e) => setNewPatientAge(e.target.value)}
                  placeholder="Enter age"
                  className="mt-1"
                />
              </div>
            </div>

            {/* Genetic Predisposition Section */}
            <div className="mb-6">
              <Label className="text-base font-medium mb-3 block">
                Genetic Predispositions (select all that apply)
              </Label>
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ckd-predisposition"
                    checked={newPatientGeneticPredispositions.includes("ckd")}
                    onCheckedChange={(checked) => handleGeneticPredispositionChange("ckd", checked as boolean)}
                  />
                  <Label htmlFor="ckd-predisposition" className="text-sm">
                    Genetically predisposed to Chronic Kidney Disease (CKD)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="diabetes-predisposition"
                    checked={newPatientGeneticPredispositions.includes("diabetes")}
                    onCheckedChange={(checked) => handleGeneticPredispositionChange("diabetes", checked as boolean)}
                  />
                  <Label htmlFor="diabetes-predisposition" className="text-sm">
                    Genetically predisposed to Diabetes
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="liver-predisposition"
                    checked={newPatientGeneticPredispositions.includes("liver")}
                    onCheckedChange={(checked) => handleGeneticPredispositionChange("liver", checked as boolean)}
                  />
                  <Label htmlFor="liver-predisposition" className="text-sm">
                    Genetically predisposed to Liver Failure
                  </Label>
                </div>
              </div>
            </div>

            {/* File Upload Section */}
            <div className="space-y-4">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <Label htmlFor="labFile">Lab Data (CSV) - Recommended for Accuracy</Label>
                  <Input
                    id="labFile"
                    type="file"
                    accept=".csv"
                    onChange={(e) => setLabFile(e.target.files?.[0] || null)}
                    className="file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  {labFile && (
                    <div>
                      <Label className="text-sm">Lab Data Collection Date</Label>
                      <div className="flex gap-2 mt-1">
                        <select
                          value={labDataMonth}
                          onChange={(e) => setLabDataMonth(e.target.value)}
                          className="flex-1 px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
                        >
                          <option value="">Month</option>
                          <option value="01">January</option>
                          <option value="02">February</option>
                          <option value="03">March</option>
                          <option value="04">April</option>
                          <option value="05">May</option>
                          <option value="06">June</option>
                          <option value="07">July</option>
                          <option value="08">August</option>
                          <option value="09">September</option>
                          <option value="10">October</option>
                          <option value="11">November</option>
                          <option value="12">December</option>
                        </select>
                        <Input
                          type="number"
                          value={labDataYear}
                          onChange={(e) => setLabDataYear(e.target.value)}
                          placeholder="Year"
                          min="1900"
                          max="2030"
                          className="w-20"
                        />
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-slate-500">CSV file with lab results (provides most accurate analysis)</p>
                </div>
                
                <div className="space-y-3">
                  <Label htmlFor="notesFile">Clinical Notes (TXT)</Label>
                  <Input
                    id="notesFile"
                    type="file"
                    accept=".txt"
                    onChange={(e) => setNotesFile(e.target.files?.[0] || null)}
                    className="file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-sm file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                  {notesFile && (
                    <div>
                      <Label className="text-sm">Clinical Notes Date</Label>
                      <div className="flex gap-2 mt-1">
                        <select
                          value={clinicalNotesMonth}
                          onChange={(e) => setClinicalNotesMonth(e.target.value)}
                          className="flex-1 px-3 py-2 border border-slate-300 rounded-md text-sm bg-white"
                        >
                          <option value="">Month</option>
                          <option value="01">January</option>
                          <option value="02">February</option>
                          <option value="03">March</option>
                          <option value="04">April</option>
                          <option value="05">May</option>
                          <option value="06">June</option>
                          <option value="07">July</option>
                          <option value="08">August</option>
                          <option value="09">September</option>
                          <option value="10">October</option>
                          <option value="11">November</option>
                          <option value="12">December</option>
                        </select>
                        <Input
                          type="number"
                          value={clinicalNotesYear}
                          onChange={(e) => setClinicalNotesYear(e.target.value)}
                          placeholder="Year"
                          min="1900"
                          max="2030"
                          className="w-20"
                        />
                      </div>
                    </div>
                  )}
                  <p className="text-xs text-slate-500">TXT file with clinical notes (can provide insights without lab data)</p>
                </div>
              </div>
              
              <div className="flex gap-2 flex-wrap">
                <Button 
                  onClick={handleCreatePatientWithData}
                  disabled={createPatientMutation.isPending || !newPatientName.trim() || (!labFile && !notesFile)}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  {createPatientMutation.isPending ? "Adding & Analyzing..." : "Add Patient & Analyze Data"}
                </Button>
                <Button 
                  onClick={handleCreatePatient}
                  disabled={createPatientMutation.isPending || !newPatientName.trim()}
                  variant="outline"
                  size="sm"
                >
                  {createPatientMutation.isPending ? "Adding..." : "Add Patient Only"}
                </Button>
                <Button 
                  onClick={() => {
                    generateSampleData();
                    setShowAddForm(false);
                    setNewPatientName("");
                    setLabFile(null);
                    setNotesFile(null);
                    setLabDataMonth("");
                    setLabDataYear("");
                    setClinicalNotesMonth("");
                    setClinicalNotesYear("");
                  }}
                  variant="outline"
                  size="sm"
                  className="text-green-600 border-green-600 hover:bg-green-50"
                >
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                  </svg>
                  Use Sample Data
                </Button>
                <Button 
                  onClick={() => {
                    setShowAddForm(false);
                    setNewPatientName("");
                    setLabFile(null);
                    setNotesFile(null);
                    setLabDataMonth("");
                    setLabDataYear("");
                    setClinicalNotesMonth("");
                    setClinicalNotesYear("");
                  }}
                  variant="outline"
                  size="sm"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        <div>
          <Label className="text-sm font-medium">Select Patient</Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-48 overflow-y-auto">
            {isLoading ? (
              <div className="col-span-full text-center py-4 text-slate-500">
                Loading patients...
              </div>
            ) : patients.length === 0 ? (
              <div className="col-span-full text-center py-4 text-slate-500">
                No patients found. Create a new patient or use sample data.
              </div>
            ) : (
              patients.map((patient: Patient) => (
                <div
                  key={patient.id}
                  className={`relative group border rounded-lg transition-colors ${
                    selectedPatient === patient.name
                      ? "border-blue-600 bg-blue-50"
                      : "border-slate-200 hover:border-blue-300"
                  }`}
                >
                  <button
                    onClick={() => onPatientSelect(patient.name)}
                    className={`w-full p-3 text-left transition-colors ${
                      selectedPatient === patient.name
                        ? "text-blue-800"
                        : "hover:bg-blue-50"
                    }`}
                  >
                    <div className="font-medium pr-8">{patient.name}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      Added: {new Date(patient.createdAt).toLocaleDateString()}
                    </div>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeletePatient(patient.id, patient.name);
                    }}
                    disabled={deletePatientMutation.isPending}
                    className="absolute top-2 right-2 p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Delete patient"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {selectedPatient && (
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <div className="flex items-center gap-2 text-blue-800">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Selected: {selectedPatient}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}