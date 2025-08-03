import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/navbar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, Brain, Database, Palette, Shield, Trash2, TestTube } from "lucide-react";

interface AppSettings {
  aiModel: 'fast' | 'accurate';
  llmProvider: 'openai' | 'gemini';
  theme: 'light' | 'dark';
  layout: 'horizontal' | 'vertical';
  demoMode: boolean;
  csvColumnMapping: {
    date: string;
    eGFR: string;
    creatinine: string;
    hbA1c: string;
    alt: string;
    proteinuria: string;
  };
}

const defaultSettings: AppSettings = {
  aiModel: 'fast',
  llmProvider: 'openai',
  theme: 'light',
  layout: 'horizontal',
  demoMode: true,
  csvColumnMapping: {
    date: 'date',
    eGFR: 'eGFR',
    creatinine: 'creatinine',
    hbA1c: 'hbA1c',
    alt: 'alt',
    proteinuria: 'proteinuria'
  }
};

export default function Settings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [isDirty, setIsDirty] = useState(false);

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('healthai-settings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings({ ...defaultSettings, ...parsed });
      } catch (error) {
        console.error('Failed to parse saved settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = () => {
    localStorage.setItem('healthai-settings', JSON.stringify(settings));
    setIsDirty(false);
    toast({
      title: "Settings Saved",
      description: "Your preferences have been updated successfully.",
    });

    // Apply theme immediately
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Clear all data mutation
  const clearDataMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/clear-all-data', { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to clear data');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries();
      toast({
        title: "Data Cleared",
        description: "All patient data has been removed for a fresh demo.",
      });
    },
    onError: (error) => {
      toast({
        title: "Clear Failed",
        description: "Failed to clear data. Please try again.",
        variant: "destructive",
      });
    },
  });

  const updateSetting = (key: keyof AppSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };

  const updateColumnMapping = (field: keyof AppSettings['csvColumnMapping'], value: string) => {
    setSettings(prev => ({
      ...prev,
      csvColumnMapping: { ...prev.csvColumnMapping, [field]: value }
    }));
    setIsDirty(true);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="container mx-auto p-6 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <SettingsIcon className="h-8 w-8 text-primary" />
        <div>
          <h1 className="text-3xl font-bold">Settings</h1>
          <p className="text-muted-foreground">
            Customize your HealthAI Assistant experience and system preferences
          </p>
        </div>
      </div>

      <div className="grid gap-6">
        {/* AI Model & Data Preferences */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-blue-600" />
              <CardTitle>AI Model & Data Preferences</CardTitle>
            </div>
            <CardDescription>
              Configure AI models and data processing options for optimal performance
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Model Selection */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Analysis Mode</Label>
              <RadioGroup
                value={settings.aiModel}
                onValueChange={(value: 'fast' | 'accurate') => updateSetting('aiModel', value)}
                className="grid grid-cols-2 gap-4"
              >
                <div className="flex items-center space-x-2 border rounded-lg p-4">
                  <RadioGroupItem value="fast" id="fast" />
                  <div className="grid gap-1.5">
                    <Label htmlFor="fast" className="font-medium">Fast Demo Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Optimized for quick demonstrations and rapid analysis
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-2 border rounded-lg p-4">
                  <RadioGroupItem value="accurate" id="accurate" />
                  <div className="grid gap-1.5">
                    <Label htmlFor="accurate" className="font-medium">High Accuracy Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Detailed analysis with comprehensive clinical reasoning
                    </p>
                  </div>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            {/* LLM Provider */}
            <div className="space-y-3">
              <Label className="text-base font-medium">AI Provider</Label>
              <Select value={settings.llmProvider} onValueChange={(value: 'openai' | 'gemini') => updateSetting('llmProvider', value)}>
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="openai">OpenAI GPT-4</SelectItem>
                  <SelectItem value="gemini">Google Gemini</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-sm text-muted-foreground">
                Switch between different LLM providers to showcase modularity
              </p>
            </div>

            <Separator />

            {/* CSV Column Mapping */}
            <div className="space-y-3">
              <Label className="text-base font-medium">CSV Column Mapping</Label>
              <p className="text-sm text-muted-foreground">
                Configure expected column names for flexible data import
              </p>
              <div className="grid grid-cols-2 gap-4">
                {Object.entries(settings.csvColumnMapping).map(([field, value]) => (
                  <div key={field} className="space-y-2">
                    <Label className="text-sm font-medium capitalize">{field}</Label>
                    <Input
                      value={value}
                      onChange={(e) => updateColumnMapping(field as keyof AppSettings['csvColumnMapping'], e.target.value)}
                      placeholder={`Column name for ${field}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Interface & User Experience */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-5 w-5 text-purple-600" />
              <CardTitle>Interface & User Experience</CardTitle>
            </div>
            <CardDescription>
              Customize the look and feel of your dashboard
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Theme Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Dark Theme</Label>
                <p className="text-sm text-muted-foreground">
                  Switch between light and dark interface themes
                </p>
              </div>
              <Switch
                checked={settings.theme === 'dark'}
                onCheckedChange={(checked) => updateSetting('theme', checked ? 'dark' : 'light')}
              />
            </div>

            <Separator />

            {/* Layout Options */}
            <div className="space-y-3">
              <Label className="text-base font-medium">Navigation Layout</Label>
              <RadioGroup
                value={settings.layout}
                onValueChange={(value: 'horizontal' | 'vertical') => updateSetting('layout', value)}
                className="flex gap-6"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="horizontal" id="horizontal" />
                  <Label htmlFor="horizontal">Horizontal Menu</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="vertical" id="vertical" />
                  <Label htmlFor="vertical">Vertical Sidebar</Label>
                </div>
              </RadioGroup>
              <p className="text-sm text-muted-foreground">
                Choose your preferred navigation menu layout
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Administrative & Demo Controls */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-green-600" />
              <CardTitle>Administrative & Demo Controls</CardTitle>
            </div>
            <CardDescription>
              Demo management and system administration tools
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Demo Mode Toggle */}
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <Label className="text-base font-medium">Demo Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Enable demo mode with sample data for presentations
                </p>
              </div>
              <div className="flex items-center gap-2">
                <TestTube className="h-4 w-4 text-muted-foreground" />
                <Switch
                  checked={settings.demoMode}
                  onCheckedChange={(checked) => updateSetting('demoMode', checked)}
                />
              </div>
            </div>

            <Separator />

            {/* Clear All Data */}
            <div className="space-y-3">
              <Label className="text-base font-medium text-destructive">Danger Zone</Label>
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="destructive" className="w-full">
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear All Patient Data
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Clear All Data?</AlertDialogTitle>
                    <AlertDialogDescription>
                      This action will permanently delete all patient records, analysis results, and uploaded files. 
                      This is useful for resetting the app for a fresh demonstration.
                      <br /><br />
                      <strong>This action cannot be undone.</strong>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={() => clearDataMutation.mutate()}
                      className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    >
                      {clearDataMutation.isPending ? "Clearing..." : "Clear All Data"}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
              <p className="text-sm text-muted-foreground">
                Remove all data to start with a clean slate for demonstrations
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Save Settings */}
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setSettings(defaultSettings);
              setIsDirty(true);
            }}
          >
            Reset to Defaults
          </Button>
          <Button onClick={saveSettings} disabled={!isDirty}>
            {isDirty ? "Save Changes" : "Settings Saved"}
          </Button>
        </div>
      </div>

      {/* Professional Disclaimer */}
      <Card className="mt-8 border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-950/20">
        <CardContent className="pt-6">
          <div className="flex gap-3">
            <Shield className="h-5 w-5 text-amber-600 mt-0.5" />
            <div className="space-y-2">
              <h3 className="font-semibold text-amber-800 dark:text-amber-200">
                Hackathon Prototype Disclaimer
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                This is a demonstration prototype developed for hackathon purposes only. 
                It is not a medical device and should not be used for actual clinical decision-making. 
                All patient data shown is synthetic and for demonstration purposes only.
                Consult qualified healthcare professionals for medical advice.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}