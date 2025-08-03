import { useQuery } from "@tanstack/react-query";
import Navbar from "@/components/navbar";
import { usePatient } from "@/context/patient-context";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

export default function History() {
  const { selectedPatient, selectPatient } = usePatient();

  // Get all patients for selection
  const { data: allPatients = [] } = useQuery({
    queryKey: ["/api/patients"],
  });

  const { data: patientHistory = [], isLoading } = useQuery({
    queryKey: ["/api/patients/name", selectedPatient, "history"],
    enabled: !!selectedPatient,
  });

  // Sort patients alphabetically 
  const sortedPatients = Array.isArray(allPatients) ? [...allPatients].sort((a: any, b: any) => a.name.localeCompare(b.name)) : [];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRiskBadgeColor = (risk: string | undefined) => {
    if (!risk) return 'bg-gray-100 text-gray-800 border-gray-200';
    switch (risk.toLowerCase()) {
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      case 'moderate': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
              </svg>
              Patient History
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* Patient Selection */}
            <div className="mb-6">
              <Label htmlFor="patient-select" className="text-base font-medium mb-3 block">
                Select Patient
              </Label>
              <Select value={selectedPatient || ""} onValueChange={selectPatient}>
                <SelectTrigger className="w-full max-w-md">
                  <SelectValue placeholder="Choose a patient to view their history" />
                </SelectTrigger>
                <SelectContent>
                  {sortedPatients.map((patient) => (
                    <SelectItem key={patient.id} value={patient.name}>
                      {patient.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {!selectedPatient ? (
              <div className="text-center py-8">
                <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                <h3 className="text-lg font-medium text-slate-900 mb-2">No Patient Selected</h3>
                <p className="text-slate-600">Please select a patient from the dropdown above to view their history.</p>
              </div>
            ) : (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-slate-900">
                    History for {selectedPatient}
                  </h2>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                    {Array.isArray(patientHistory) ? patientHistory.length : 0} {Array.isArray(patientHistory) && patientHistory.length === 1 ? 'Entry' : 'Entries'}
                  </span>
                </div>

                {isLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600">Loading patient history...</p>
                  </div>
                ) : !Array.isArray(patientHistory) || patientHistory.length === 0 ? (
                  <div className="text-center py-8">
                    <svg className="w-16 h-16 mx-auto text-slate-300 mb-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2H4zm0 2v8h12V6H4z" clipRule="evenodd" />
                    </svg>
                    <h3 className="text-lg font-medium text-slate-900 mb-2">No History Available</h3>
                    <p className="text-slate-600">This patient has no analysis history yet.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {Array.isArray(patientHistory) && patientHistory.map((entry: any, index: number) => (
                      <Card key={entry.id} className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">Analysis #{Array.isArray(patientHistory) ? patientHistory.length - index : index + 1}</CardTitle>
                            <div className="text-sm text-slate-500">
                              {formatDate(entry.createdAt)}
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="pt-0">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Data Sources */}
                            <div>
                              <h4 className="font-medium text-slate-900 mb-2">Data Sources</h4>
                              <div className="space-y-1">
                                {entry.labDataDate && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                      <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    Lab Data ({entry.labDataDate})
                                  </div>
                                )}
                                {entry.clinicalNotesDate && (
                                  <div className="flex items-center gap-2 text-sm">
                                    <svg className="w-4 h-4 text-green-600" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0v12h8V4H6z" clipRule="evenodd" />
                                    </svg>
                                    Clinical Notes ({entry.clinicalNotesDate})
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Risk Scores */}
                            <div>
                              <h4 className="font-medium text-slate-900 mb-2">Risk Assessment</h4>
                              <div className="space-y-2">
                                {entry.riskScores && Object.entries(entry.riskScores).map(([condition, risk]: [string, any]) => (
                                  <div key={condition} className="flex items-center justify-between">
                                    <span className="text-sm text-slate-600 capitalize">
                                      {condition.replace(/([A-Z])/g, ' $1').trim()}
                                    </span>
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getRiskBadgeColor(risk?.risk)}`}>
                                      {risk?.risk || 'Unknown'}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* AI Analysis Summary */}
                          {entry.aiAnalysis && (
                            <div className="mt-4 pt-4 border-t border-slate-200">
                              <h4 className="font-medium text-slate-900 mb-2">AI Analysis Summary</h4>
                              <p className="text-sm text-slate-600 line-clamp-3">
                                {entry.aiAnalysis.summary || 'Analysis completed successfully.'}
                              </p>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}