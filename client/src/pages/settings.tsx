import Navbar from "@/components/navbar";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

export default function Settings() {
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
              </svg>
              Settings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">Application Settings</h3>
                <p className="text-slate-600 mb-4">Configure your HealthAI Assistant preferences.</p>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <div>
                      <label className="text-sm font-medium text-slate-900">Demo Mode</label>
                      <p className="text-xs text-slate-500">Currently running in demonstration mode</p>
                    </div>
                    <div className="badge badge-primary">Active</div>
                  </div>
                  
                  <div className="flex items-center justify-between py-3 border-b border-slate-200">
                    <div>
                      <label className="text-sm font-medium text-slate-900">Data Privacy</label>
                      <p className="text-xs text-slate-500">Patient data is shared across all users</p>
                    </div>
                    <div className="badge badge-warning">Shared</div>
                  </div>
                  
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <label className="text-sm font-medium text-slate-900">Analysis Engine</label>
                      <p className="text-xs text-slate-500">AI-powered risk assessment system</p>
                    </div>
                    <div className="badge badge-success">Online</div>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <svg className="w-5 h-5 text-blue-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <h4 className="font-medium text-blue-900">About This Application</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      HealthAI Assistant is a demonstration platform for medical risk analysis. 
                      This system processes lab data and clinical notes to provide AI-powered health insights.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}