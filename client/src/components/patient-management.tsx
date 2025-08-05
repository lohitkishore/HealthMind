import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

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
  enableNavigation?: boolean;
}

export default function PatientManagement({ onPatientSelect, onAnalysisComplete, selectedPatient, showPatientSelector = true, showEditMode = false, enableNavigation = false }: PatientManagementProps) {
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientDateOfBirth, setNewPatientDateOfBirth] = useState("");
  const [newPatientGender, setNewPatientGender] = useState("");
  const [newPatientGeneticPredispositions, setNewPatientGeneticPredispositions] = useState<string[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [editPatientName, setEditPatientName] = useState("");
  const [editPatientDateOfBirth, setEditPatientDateOfBirth] = useState("");
  const [editPatientGender, setEditPatientGender] = useState("");
  const [editPatientGeneticPredispositions, setEditPatientGeneticPredispositions] = useState<string[]>([]);
  const [labFile, setLabFile] = useState<File | null>(null);
  const [notesFile, setNotesFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: patients = [], isLoading } = useQuery<Patient[]>({
    queryKey: ["/api/patients"],
  });

  const createPatientMutation = useMutation({
    mutationFn: async (patientData: { 
      name: string; 
      dateOfBirth?: string; 
      gender?: string; 
      geneticPredispositions?: string[] 
    }) => {
      const response = await apiRequest("POST", "/api/patients", patientData);
      return await response.json();
    },
    onSuccess: (newPatient) => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      onPatientSelect(newPatient.name);
      setNewPatientName("");
      setNewPatientDateOfBirth("");
      setNewPatientGender("");
      setNewPatientGeneticPredispositions([]);
      setShowAddForm(false);
      toast({
        title: "Patient Created",
        description: `${newPatient.name} has been added successfully.`,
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

  const analyzeDataMutation = useMutation({
    mutationFn: async ({ patientName, labFile, notesFile }: { 
      patientName: string; 
      labFile?: File; 
      notesFile?: File; 
    }) => {
      const formData = new FormData();
      formData.append("patientName", patientName);
      if (labFile) formData.append("labData", labFile);
      if (notesFile) formData.append("clinicalNotes", notesFile);

      const response = await fetch("/api/analyze", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error(`Failed to analyze data: ${response.statusText}`);
      }

      return await response.json();
    },
    onSuccess: (data) => {
      if (onAnalysisComplete) {
        onAnalysisComplete(data);
      }
      
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      queryClient.invalidateQueries({ 
        queryKey: ["/api/patients/name", data.patientName, "history"] 
      });
      
      toast({
        title: "Analysis Complete",
        description: `Medical data analysis completed for ${data.patientName}`,
      });
      
      setLabFile(null);
      setNotesFile(null);
    },
    onError: (error) => {
      toast({
        title: "Analysis Failed", 
        description: error instanceof Error ? error.message : "Failed to analyze data",
        variant: "destructive",
      });
    },
  });

  const generateSampleDataMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/generate-sample-patients", {
        count: 3,
        generateMultipleEntries: true
      });
      return await response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      
      toast({
        title: "Sample Patients Generated",
        description: `Generated ${data.patients?.length || 3} patients with comprehensive medical histories`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to generate sample patients",
        variant: "destructive",
      });
    },
  });

  const updatePatientMutation = useMutation({
    mutationFn: async (patientData: { 
      id: number;
      name: string; 
      dateOfBirth?: string; 
      gender?: string; 
      geneticPredispositions?: string[] 
    }) => {
      const response = await apiRequest("PUT", `/api/patients/${patientData.id}`, patientData);
      return await response.json();
    },
    onSuccess: (updatedPatient) => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      setEditingPatient(null);
      setEditPatientName("");
      setEditPatientDateOfBirth("");
      setEditPatientGender("");
      setEditPatientGeneticPredispositions([]);
      toast({
        title: "Patient Updated",
        description: `${updatedPatient.name} has been updated successfully.`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update patient",
        variant: "destructive",
      });
    },
  });

  const deletePatientMutation = useMutation({
    mutationFn: async (patientId: number) => {
      const response = await apiRequest("DELETE", `/api/patients/${patientId}`, {});
      return response.json();
    },
    onSuccess: (data, patientId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/patients"] });
      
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

  const handleAddPatient = () => {
    if (!newPatientName.trim()) {
      toast({
        title: "Error",
        description: "Patient name is required",
        variant: "destructive",
      });
      return;
    }

    createPatientMutation.mutate({
      name: newPatientName.trim(),
      dateOfBirth: newPatientDateOfBirth || undefined,
      gender: newPatientGender || undefined,
      geneticPredispositions: newPatientGeneticPredispositions.length > 0 ? newPatientGeneticPredispositions : undefined,
    });
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setEditPatientName(patient.name);
    setEditPatientDateOfBirth(patient.dateOfBirth || "");
    setEditPatientGender(patient.gender || "");
    setEditPatientGeneticPredispositions([]); // Would need to fetch from backend if stored
    setShowAddForm(false);
  };

  const handleUpdatePatient = () => {
    if (!editPatientName.trim()) {
      toast({
        title: "Error",
        description: "Patient name is required",
        variant: "destructive",
      });
      return;
    }

    if (!editingPatient) return;

    updatePatientMutation.mutate({
      id: editingPatient.id,
      name: editPatientName.trim(),
      dateOfBirth: editPatientDateOfBirth || undefined,
      gender: editPatientGender || undefined,
      geneticPredispositions: editPatientGeneticPredispositions.length > 0 ? editPatientGeneticPredispositions : undefined,
    });
  };

  const handleCancelEdit = () => {
    setEditingPatient(null);
    setEditPatientName("");
    setEditPatientDateOfBirth("");
    setEditPatientGender("");
    setEditPatientGeneticPredispositions([]);
  };

  const handleAnalyzeData = () => {
    if (!selectedPatient) {
      toast({
        title: "Error",
        description: "Please select a patient first",
        variant: "destructive",
      });
      return;
    }

    if (!labFile && !notesFile) {
      toast({
        title: "Error",
        description: "Please upload at least one file (lab data or clinical notes)",
        variant: "destructive",
      });
      return;
    }

    analyzeDataMutation.mutate({
      patientName: selectedPatient,
      labFile: labFile || undefined,
      notesFile: notesFile || undefined,
    });
  };

  const handleAddPatientWithFiles = async () => {
    if (!newPatientName.trim()) {
      toast({
        title: "Error",
        description: "Patient name is required",
        variant: "destructive",
      });
      return;
    }

    if (!labFile && !notesFile) {
      toast({
        title: "Error",
        description: "Please select at least one file to analyze",
        variant: "destructive",
      });
      return;
    }

    // First create the patient
    try {
      const patientData = {
        name: newPatientName.trim(),
        dateOfBirth: newPatientDateOfBirth || undefined,
        gender: newPatientGender || undefined,
        geneticPredispositions: newPatientGeneticPredispositions.length > 0 ? newPatientGeneticPredispositions : undefined,
      };

      const response = await apiRequest("POST", "/api/patients", patientData);
      const newPatient = await response.json();

      // Clear form
      setNewPatientName("");
      setNewPatientDateOfBirth("");
      setNewPatientGender("");
      setNewPatientGeneticPredispositions([]);
      setShowAddForm(false);

      // Auto-select the new patient
      onPatientSelect(newPatient.name);

      // Now analyze the files for this patient
      analyzeDataMutation.mutate({
        patientName: newPatient.name,
        labFile: labFile || undefined,
        notesFile: notesFile || undefined,
      });

      toast({
        title: "Patient Created",
        description: `${newPatient.name} has been created and analysis started`,
      });

    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create patient",
        variant: "destructive",
      });
    }
  };

  const handleGeneticPredispositionChange = (predisposition: string, checked: boolean, isEdit: boolean = false) => {
    if (isEdit) {
      if (checked) {
        setEditPatientGeneticPredispositions(prev => [...prev, predisposition]);
      } else {
        setEditPatientGeneticPredispositions(prev => prev.filter(p => p !== predisposition));
      }
    } else {
      if (checked) {
        setNewPatientGeneticPredispositions(prev => [...prev, predisposition]);
      } else {
        setNewPatientGeneticPredispositions(prev => prev.filter(p => p !== predisposition));
      }
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            {showEditMode ? "Patient Management" : "Patient Management"}
          </span>
          <div className="flex gap-2">
            <Button
              onClick={() => {
                setShowAddForm(!showAddForm);
                if (editingPatient) {
                  handleCancelEdit();
                }
              }}
              size="sm"
              variant="outline"
            >
              {showAddForm ? "Cancel" : "Add Patient"}
            </Button>
            <Button
              onClick={() => generateSampleDataMutation.mutate()}
              disabled={generateSampleDataMutation.isPending}
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white"
            >
              {generateSampleDataMutation.isPending ? "Generating..." : "Generate Sample Patients"}
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {(showAddForm || editingPatient) && (
          <div className="mb-6 p-4 border rounded-lg bg-slate-50 dark:bg-slate-800">
            <h3 className="font-medium mb-4">
              {editingPatient ? `Edit Patient: ${editingPatient.name}` : "Add New Patient"}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="patient-name">Patient Name *</Label>
                <Input
                  id="patient-name"
                  value={editingPatient ? editPatientName : newPatientName}
                  onChange={(e) => editingPatient ? setEditPatientName(e.target.value) : setNewPatientName(e.target.value)}
                  placeholder="Enter patient name"
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="patient-dob">Date of Birth</Label>
                <Input
                  id="patient-dob"
                  type="date"
                  value={editingPatient ? editPatientDateOfBirth : newPatientDateOfBirth}
                  onChange={(e) => editingPatient ? setEditPatientDateOfBirth(e.target.value) : setNewPatientDateOfBirth(e.target.value)}
                  className="w-full"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="patient-gender">Gender</Label>
                <Select 
                  value={editingPatient ? editPatientGender : newPatientGender} 
                  onValueChange={(value) => editingPatient ? setEditPatientGender(value) : setNewPatientGender(value)}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                    <SelectItem value="Other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-2">
                <Label>Genetic Predispositions</Label>
                <div className="space-y-2">
                  {["ckd", "diabetes", "liver"].map((predisposition) => (
                    <div key={predisposition} className="flex items-center space-x-2">
                      <Checkbox
                        id={predisposition}
                        checked={editingPatient ? 
                          editPatientGeneticPredispositions.includes(predisposition) : 
                          newPatientGeneticPredispositions.includes(predisposition)
                        }
                        onCheckedChange={(checked) => 
                          handleGeneticPredispositionChange(predisposition, checked as boolean, !!editingPatient)
                        }
                      />
                      <Label htmlFor={predisposition} className="capitalize">
                        {predisposition === "ckd" ? "Chronic Kidney Disease" : 
                         predisposition === "diabetes" ? "Diabetes" : "Liver Disease"}
                      </Label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            
            {/* File Upload Section for New Patient */}
            {!editingPatient && (
              <div className="mt-4 space-y-4">
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="text-sm font-medium text-blue-800 mb-3">
                    Upload Medical Data (Optional - can be added later)
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="new-lab-file" className="text-sm font-medium flex items-center gap-2">
                        <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                        Lab Data (CSV) {labFile && <span className="text-green-600">✓</span>}
                      </Label>
                      <Input
                        id="new-lab-file"
                        type="file"
                        accept=".csv"
                        onChange={(e) => setLabFile(e.target.files?.[0] || null)}
                        className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                      />
                      <p className="text-xs text-slate-500">
                        {labFile ? `Selected: ${labFile.name}` : "CSV file with lab results"}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="new-notes-file" className="text-sm font-medium flex items-center gap-2">
                        <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
                        </svg>
                        Clinical Notes (TXT) {notesFile && <span className="text-green-600">✓</span>}
                      </Label>
                      <Input
                        id="new-notes-file"
                        type="file"
                        accept=".txt"
                        onChange={(e) => setNotesFile(e.target.files?.[0] || null)}
                        className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                      />
                      <p className="text-xs text-slate-500">
                        {notesFile ? `Selected: ${notesFile.name}` : "TXT file with clinical notes"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="flex gap-2 mt-4">
              <Button
                onClick={editingPatient ? handleUpdatePatient : handleAddPatient}
                disabled={editingPatient ? updatePatientMutation.isPending : createPatientMutation.isPending}
                size="sm"
              >
                {editingPatient ? 
                  (updatePatientMutation.isPending ? "Updating..." : "Update Patient") :
                  (createPatientMutation.isPending ? "Adding..." : "Add Patient")
                }
              </Button>
              
              {/* Add Patient with Files Button */}
              {!editingPatient && (labFile || notesFile) && (
                <Button
                  onClick={handleAddPatientWithFiles}
                  disabled={createPatientMutation.isPending || analyzeDataMutation.isPending}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700"
                >
                  {createPatientMutation.isPending || analyzeDataMutation.isPending ? 
                    "Processing..." : 
                    "Add Patient & Analyze Files"
                  }
                </Button>
              )}
              <Button 
                onClick={() => {
                  if (editingPatient) {
                    handleCancelEdit();
                  } else {
                    setShowAddForm(false);
                    setNewPatientName("");
                    setNewPatientDateOfBirth("");
                    setNewPatientGender("");
                    setNewPatientGeneticPredispositions([]);
                  }
                }}
                variant="outline"
                size="sm"
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-medium">Select Patient to Upload Data</Label>
            <div className="text-xs text-slate-500">
              Click a patient below to upload lab data or clinical notes
            </div>
          </div>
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
                      ? "border-blue-600 bg-blue-50 dark:bg-blue-900/20"
                      : "border-slate-200 hover:border-blue-300"
                  }`}
                >
                  <button
                    onClick={() => {
                      onPatientSelect(patient.name);
                      if (enableNavigation) {
                        setLocation('/dashboard');
                      }
                    }}
                    className={`w-full p-3 text-left transition-colors ${
                      selectedPatient === patient.name
                        ? "text-blue-800 dark:text-blue-200"
                        : "hover:bg-blue-50 dark:hover:bg-blue-900/10"
                    }`}
                  >
                    <div className="font-medium pr-16">{patient.name}</div>
                    <div className="text-xs text-slate-500 mt-1">
                      {patient.dateOfBirth && (
                        <span>Age: {new Date().getFullYear() - new Date(patient.dateOfBirth).getFullYear()} • </span>
                      )}
                      Added: {new Date(patient.createdAt).toLocaleDateString()}
                    </div>
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditPatient(patient);
                    }}
                    className="absolute top-2 right-8 p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Edit patient"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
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
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <div className="flex items-center gap-2 text-blue-800 dark:text-blue-200 mb-4">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span className="font-medium">Selected: {selectedPatient}</span>
            </div>
            
            <div className="space-y-4 mb-4">
              <div className="text-sm font-medium text-slate-700 mb-2">
                Upload Medical Data (Select one or both files for analysis)
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="lab-file" className="text-sm font-medium flex items-center gap-2">
                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                    </svg>
                    Lab Data (CSV) {labFile && <span className="text-green-600">✓</span>}
                  </Label>
                  <Input
                    id="lab-file"
                    type="file"
                    accept=".csv"
                    onChange={(e) => setLabFile(e.target.files?.[0] || null)}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  />
                  <p className="text-xs text-slate-500">
                    {labFile ? `Selected: ${labFile.name}` : "CSV file with lab results (provides most accurate analysis)"}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="notes-file" className="text-sm font-medium flex items-center gap-2">
                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
                    </svg>
                    Clinical Notes (TXT) {notesFile && <span className="text-green-600">✓</span>}
                  </Label>
                  <Input
                    id="notes-file"
                    type="file"
                    accept=".txt"
                    onChange={(e) => setNotesFile(e.target.files?.[0] || null)}
                    className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-green-50 file:text-green-700 hover:file:bg-green-100"
                  />
                  <p className="text-xs text-slate-500">
                    {notesFile ? `Selected: ${notesFile.name}` : "TXT file with clinical notes (works without lab data)"}
                  </p>
                </div>
              </div>
              
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-amber-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                  <div className="text-sm text-amber-800">
                    <p className="font-medium">Upload Options:</p>
                    <ul className="mt-1 text-xs space-y-1">
                      <li>• Upload <strong>both files</strong> for the most comprehensive analysis</li>
                      <li>• Upload <strong>lab data only</strong> for quantitative risk assessment</li>
                      <li>• Upload <strong>clinical notes only</strong> for qualitative health insights</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 flex-wrap">
              <Button 
                onClick={handleAnalyzeData}
                disabled={analyzeDataMutation.isPending}
                className="flex items-center gap-2"
                size="lg"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                {analyzeDataMutation.isPending ? "Analyzing..." : "Analyze Data"}
              </Button>
              
              <Button 
                onClick={() => generateSampleDataMutation.mutate(selectedPatient)}
                disabled={generateSampleDataMutation.isPending}
                variant="outline"
                size="lg"
                className="flex items-center gap-2"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                </svg>
                {generateSampleDataMutation.isPending ? "Generating..." : "Add Sample Data"}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}