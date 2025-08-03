import { createContext, useContext, useState, ReactNode } from "react";

interface PatientContextType {
  selectedPatient: string;
  setSelectedPatient: (patient: string) => void;
  selectPatient: (patient: string) => void;
  analysisData: any;
  setAnalysisData: (data: any) => void;
}

const PatientContext = createContext<PatientContextType | undefined>(undefined);

export function PatientProvider({ children }: { children: ReactNode }) {
  const [selectedPatient, setSelectedPatient] = useState<string>("");
  const [analysisData, setAnalysisData] = useState<any>(null);

  return (
    <PatientContext.Provider value={{
      selectedPatient,
      setSelectedPatient,
      selectPatient: setSelectedPatient,
      analysisData,
      setAnalysisData
    }}>
      {children}
    </PatientContext.Provider>
  );
}

export function usePatient() {
  const context = useContext(PatientContext);
  if (context === undefined) {
    throw new Error('usePatient must be used within a PatientProvider');
  }
  return context;
}