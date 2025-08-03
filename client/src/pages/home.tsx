import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { 
  Brain, 
  TrendingUp, 
  FileText, 
  Upload, 
  AlertTriangle, 
  Shield, 
  Activity,
  Stethoscope,
  BarChart3,
  Clock,
  CheckCircle2,
  ArrowRight
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-900 dark:via-gray-800 dark:to-blue-900">
      {/* Hero Section */}
      <div className="container mx-auto px-6 pt-12 pb-16">
        <div className="text-center max-w-4xl mx-auto">
          <Badge className="mb-4 px-4 py-2 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            🏆 AI-Powered Healthcare Innovation
          </Badge>
          
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white mb-6 leading-tight">
            HealthAI Assistant
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 mb-8 leading-relaxed">
            An intelligent AI companion for early disease detection and clinical decision support. 
            Catch the <span className="font-semibold text-red-600 dark:text-red-400">"silent killers"</span> hidden in complex patient records.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Link href="/upload">
              <Button size="lg" className="px-8 py-4 text-lg">
                <Upload className="h-5 w-5 mr-2" />
                Start Analysis
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg" className="px-8 py-4 text-lg">
                <Activity className="h-5 w-5 mr-2" />
                View Dashboard
              </Button>
            </Link>
          </div>
        </div>

        {/* Problem & Solution Section */}
        <div className="max-w-6xl mx-auto mb-16">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                The Critical Challenge
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-6 w-6 text-red-500 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Silent Killers:</strong> Chronic conditions like kidney disease, diabetes, and liver failure 
                    often progress undetected until critical stages.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Clock className="h-6 w-6 text-orange-500 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Information Overload:</strong> Doctors face overwhelming amounts of patient data 
                    across multiple visits and test results.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <FileText className="h-6 w-6 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Scattered Records:</strong> Critical patterns are lost in fragmented lab reports 
                    and clinical notes spanning months or years.
                  </p>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                Our AI-Powered Solution
              </h2>
              <div className="space-y-4 text-gray-600 dark:text-gray-300">
                <div className="flex items-start gap-3">
                  <Brain className="h-6 w-6 text-purple-500 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Intelligent Analysis:</strong> Advanced AI processes lab data and clinical notes 
                    to identify subtle patterns and early warning signs.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-6 w-6 text-green-500 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Trend Detection:</strong> Visualizes changes over time that might be invisible 
                    when viewing individual test results.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <Stethoscope className="h-6 w-6 text-blue-500 mt-0.5 flex-shrink-0" />
                  <p>
                    <strong>Clinical Recommendations:</strong> Provides actionable insights and prioritized 
                    recommendations to support clinical decision-making.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Key Features */}
        <div className="max-w-6xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Core Capabilities
          </h2>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-2 hover:border-blue-300 transition-colors">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-100 dark:bg-blue-900 rounded-full w-fit">
                  <Brain className="h-8 w-8 text-blue-600 dark:text-blue-300" />
                </div>
                <CardTitle className="text-xl">AI-Powered Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center text-base">
                  Combines laboratory data with clinical notes using advanced natural language processing 
                  and machine learning to detect patterns invisible to manual review.
                </CardDescription>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Badge variant="secondary">GPT-4 Integration</Badge>
                  <Badge variant="secondary">NLP Processing</Badge>
                  <Badge variant="secondary">Pattern Recognition</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-green-300 transition-colors">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-green-100 dark:bg-green-900 rounded-full w-fit">
                  <BarChart3 className="h-8 w-8 text-green-600 dark:text-green-300" />
                </div>
                <CardTitle className="text-xl">Trend Visualization</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center text-base">
                  Interactive charts and radar visualizations reveal subtle changes in kidney function, 
                  diabetes control, and liver health over time periods spanning months to years.
                </CardDescription>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Badge variant="secondary">Time Series</Badge>
                  <Badge variant="secondary">Risk Scoring</Badge>
                  <Badge variant="secondary">Radar Charts</Badge>
                </div>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-purple-300 transition-colors">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-purple-100 dark:bg-purple-900 rounded-full w-fit">
                  <CheckCircle2 className="h-8 w-8 text-purple-600 dark:text-purple-300" />
                </div>
                <CardTitle className="text-xl">Clinical Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-center text-base">
                  Generates prioritized, evidence-based recommendations for follow-up care, specialist 
                  referrals, and medication adjustments tailored to each patient's risk profile.
                </CardDescription>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <Badge variant="secondary">Risk Stratification</Badge>
                  <Badge variant="secondary">Care Pathways</Badge>
                  <Badge variant="secondary">Urgency Scoring</Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Call to Action */}
        <div className="max-w-4xl mx-auto text-center bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-16">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
            Ready to Transform Patient Care?
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Upload patient data and see how our AI identifies critical patterns and provides actionable insights 
            in seconds, not hours.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/upload">
              <Button size="lg" className="px-8 py-4 text-lg group">
                <Upload className="h-5 w-5 mr-2" />
                Upload Patient Data
                <ArrowRight className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button variant="outline" size="lg" className="px-8 py-4 text-lg">
                <Activity className="h-5 w-5 mr-2" />
                Explore Demo Data
              </Button>
            </Link>
          </div>
        </div>

        {/* Dual View Feature */}
        <div className="max-w-6xl mx-auto mb-16">
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-2xl p-8">
            <h3 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-8">
              Tailored for Every Audience
            </h3>
            
            <div className="grid md:grid-cols-2 gap-8">
              <div className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-600 rounded-full w-fit">
                  <Stethoscope className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  Doctor View
                </h4>
                <p className="text-gray-600 dark:text-gray-300">
                  Comprehensive clinical analysis with detailed reasoning, statistical confidence intervals, 
                  and evidence-based recommendations for healthcare professionals.
                </p>
              </div>
              
              <div className="text-center">
                <div className="mx-auto mb-4 p-3 bg-green-600 rounded-full w-fit">
                  <Activity className="h-8 w-8 text-white" />
                </div>
                <h4 className="text-xl font-semibold text-gray-900 dark:text-white mb-3">
                  Patient View
                </h4>
                <p className="text-gray-600 dark:text-gray-300">
                  Clear, non-technical summaries that help patients understand their health status 
                  and the importance of recommended follow-up care.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Professional Disclaimer */}
        <Card className="max-w-4xl mx-auto border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
          <CardContent className="pt-6">
            <div className="flex gap-3">
              <Shield className="h-6 w-6 text-amber-600 mt-0.5 flex-shrink-0" />
              <div className="space-y-2">
                <h3 className="font-semibold text-amber-800 dark:text-amber-200 text-lg">
                  Important Medical Disclaimer
                </h3>
                <p className="text-amber-700 dark:text-amber-300">
                  <strong>This is a hackathon prototype demonstration only.</strong> HealthAI Assistant is not a medical device 
                  and should never be used for actual clinical decision-making. All patient data shown is synthetic 
                  and created for demonstration purposes. This tool is designed to showcase AI capabilities in healthcare 
                  analysis and should not replace professional medical judgment.
                </p>
                <p className="text-amber-700 dark:text-amber-300 text-sm">
                  Always consult qualified healthcare professionals for medical advice, diagnosis, and treatment decisions.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}