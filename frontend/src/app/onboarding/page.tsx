'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  User, 
  Building, 
  Settings, 
  Zap, 
  CheckCircle,
  Bot
} from 'lucide-react';
import { OnboardingManager, OnboardingData, UserProfile, CompanySettings } from '../../lib/onboarding';

const steps = [
  {
    id: 1,
    title: 'Welcome to UltraOps',
    description: 'Let\'s get you set up with your intelligent IT operations assistant',
    icon: Bot,
  },
  {
    id: 2,
    title: 'Personal Information',
    description: 'Tell us about yourself and your role',
    icon: User,
  },
  {
    id: 3,
    title: 'Company Details',
    description: 'Help us understand your organization',
    icon: Building,
  },
  {
    id: 4,
    title: 'Preferences & Settings',
    description: 'Customize your experience',
    icon: Settings,
  },
  {
    id: 5,
    title: 'Integration Setup',
    description: 'Connect your existing tools',
    icon: Zap,
  },
];

export default function OnboardingPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [onboardingData, setOnboardingData] = useState<OnboardingData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // Check if user is already onboarded
    if (OnboardingManager.isOnboardingComplete()) {
      router.push('/dashboard');
      return;
    }

    // Load or initialize onboarding data
    const existingData = OnboardingManager.getOnboardingData();
    if (existingData) {
      setOnboardingData(existingData);
      setCurrentStep(existingData.step);
    } else {
      const newData = OnboardingManager.initializeOnboarding();
      setOnboardingData(newData);
    }
  }, [router]);

  const updateOnboardingData = (updates: Partial<OnboardingData>) => {
    if (!onboardingData) return;
    
    const updatedData = { ...onboardingData, ...updates };
    setOnboardingData(updatedData);
    OnboardingManager.saveOnboardingData(updatedData);
  };

  const nextStep = () => {
    if (currentStep < steps.length) {
      const nextStepNum = currentStep + 1;
      setCurrentStep(nextStepNum);
      OnboardingManager.updateOnboardingStep(nextStepNum, onboardingData || {});
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      const prevStepNum = currentStep - 1;
      setCurrentStep(prevStepNum);
      OnboardingManager.updateOnboardingStep(prevStepNum, onboardingData || {});
    }
  };

  const completeOnboarding = async () => {
    if (!onboardingData) return;
    
    setIsLoading(true);
    
    try {
      // Create and save user profile
      const userProfile = OnboardingManager.createDefaultUserProfile(onboardingData.userProfile);
      OnboardingManager.saveUserProfile(userProfile);
      
      // Create and save company settings
      const companySettings = OnboardingManager.createDefaultCompanySettings(onboardingData.companySettings);
      OnboardingManager.saveCompanySettings(companySettings);
      
      // Mark onboarding as complete
      OnboardingManager.completeOnboarding();
      
      // Redirect to dashboard
      router.push('/dashboard');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (!onboardingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-gray-50">
      {/* Progress Bar */}
      <div className="bg-white border-b border-border">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <img 
                src="/ultra_ops_logo.png" 
                alt="UltraOps" 
                className="w-10 h-10 rounded-lg"
              />
              <div>
                <h1 className="text-xl font-bold text-text-primary">UltraOps</h1>
                <p className="text-sm text-text-secondary">Setup & Configuration</p>
              </div>
            </div>
            <div className="text-sm text-text-secondary">
              Step {currentStep} of {steps.length}
            </div>
          </div>
          
          <div className="flex items-center">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors
                  ${currentStep > step.id 
                    ? 'bg-primary border-primary text-white' 
                    : currentStep === step.id 
                      ? 'border-primary text-primary bg-primary/10' 
                      : 'border-gray-300 text-gray-400'
                  }
                `}>
                  {currentStep > step.id ? (
                    <Check className="w-5 h-5" />
                  ) : (
                    <step.icon className="w-5 h-5" />
                  )}
                </div>
                
                {index < steps.length - 1 && (
                  <div className={`
                    w-16 h-0.5 mx-2 transition-colors
                    ${currentStep > step.id ? 'bg-primary' : 'bg-gray-300'}
                  `} />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Step Content */}
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          {currentStep === 1 && <WelcomeStep />}
          {currentStep === 2 && (
            <PersonalInfoStep 
              data={onboardingData.userProfile} 
              onChange={(data) => updateOnboardingData({ userProfile: { ...onboardingData.userProfile, ...data } })}
            />
          )}
          {currentStep === 3 && (
            <CompanyInfoStep 
              data={onboardingData.companySettings} 
              onChange={(data) => updateOnboardingData({ companySettings: { ...onboardingData.companySettings, ...data } })}
            />
          )}
          {currentStep === 4 && (
            <PreferencesStep 
              data={onboardingData.userProfile} 
              onChange={(data) => updateOnboardingData({ userProfile: { ...onboardingData.userProfile, ...data } })}
            />
          )}
          {currentStep === 5 && (
            <IntegrationStep 
              data={onboardingData.companySettings} 
              onChange={(data) => updateOnboardingData({ companySettings: { ...onboardingData.companySettings, ...data } })}
            />
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            <button
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:text-gray-800 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowLeft className="w-4 h-4" />
              Previous
            </button>

            {currentStep < steps.length ? (
              <button
                onClick={nextStep}
                className="flex items-center gap-2 px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
              >
                Next
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={completeOnboarding}
                disabled={isLoading}
                className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                Complete Setup
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// Step Components
function WelcomeStep() {
  return (
    <div className="text-center">
      <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-6">
        <Bot className="w-8 h-8 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Welcome to UltraOps</h2>
      <p className="text-gray-600 mb-6">
        Your intelligent IT operations assistant is here to help you manage alerts, monitor devices, 
        handle tickets, and automate tasks with the power of AI.
      </p>
      <div className="grid grid-cols-2 gap-4 text-sm">
        <div className="p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">Smart Automation</h3>
          <p className="text-blue-700">AI-powered scripts and workflows</p>
        </div>
        <div className="p-4 bg-green-50 rounded-lg">
          <h3 className="font-semibold text-green-900 mb-2">Real-time Monitoring</h3>
          <p className="text-green-700">Proactive system health tracking</p>
        </div>
        <div className="p-4 bg-purple-50 rounded-lg">
          <h3 className="font-semibold text-purple-900 mb-2">Intelligent Alerts</h3>
          <p className="text-purple-700">Smart correlation and prioritization</p>
        </div>
        <div className="p-4 bg-orange-50 rounded-lg">
          <h3 className="font-semibold text-orange-900 mb-2">Unified Dashboard</h3>
          <p className="text-orange-700">All your tools in one place</p>
        </div>
      </div>
    </div>
  );
}

function PersonalInfoStep({ data, onChange }: { data: Partial<UserProfile>; onChange: (data: Partial<UserProfile>) => void }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Personal Information</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
            <input
              type="text"
              value={data.name || ''}
              onChange={(e) => onChange({ name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="John Doe"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
            <input
              type="email"
              value={data.email || ''}
              onChange={(e) => onChange({ email: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="john@company.com"
            />
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
            <select
              value={data.role || 'technician'}
              onChange={(e) => onChange({ role: e.target.value as UserProfile['role'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="admin">Administrator</option>
              <option value="manager">Manager</option>
              <option value="technician">Technician</option>
              <option value="viewer">Viewer</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Department</label>
            <input
              type="text"
              value={data.department || ''}
              onChange={(e) => onChange({ department: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              placeholder="IT Operations"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Timezone</label>
          <select
            value={data.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone}
            onChange={(e) => onChange({ timezone: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="America/New_York">Eastern Time (UTC-5)</option>
            <option value="America/Chicago">Central Time (UTC-6)</option>
            <option value="America/Denver">Mountain Time (UTC-7)</option>
            <option value="America/Los_Angeles">Pacific Time (UTC-8)</option>
            <option value="Europe/London">London (UTC+0)</option>
            <option value="Europe/Paris">Paris (UTC+1)</option>
            <option value="Asia/Tokyo">Tokyo (UTC+9)</option>
            <option value="Australia/Sydney">Sydney (UTC+11)</option>
          </select>
        </div>
      </div>
    </div>
  );
}

function CompanyInfoStep({ data, onChange }: { data: Partial<CompanySettings>; onChange: (data: Partial<CompanySettings>) => void }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Company Information</h2>
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
          <input
            type="text"
            value={data.name || ''}
            onChange={(e) => onChange({ name: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Acme IT Solutions"
          />
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Industry</label>
            <select
              value={data.industry || ''}
              onChange={(e) => onChange({ industry: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Select Industry</option>
              <option value="technology">Technology</option>
              <option value="healthcare">Healthcare</option>
              <option value="finance">Finance</option>
              <option value="education">Education</option>
              <option value="manufacturing">Manufacturing</option>
              <option value="retail">Retail</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Company Size</label>
            <select
              value={data.size || 'medium'}
              onChange={(e) => onChange({ size: e.target.value as CompanySettings['size'] })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="small">Small (1-50 employees)</option>
              <option value="medium">Medium (51-200 employees)</option>
              <option value="large">Large (201-1000 employees)</option>
              <option value="enterprise">Enterprise (1000+ employees)</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
          <input
            type="text"
            value={data.location || ''}
            onChange={(e) => onChange({ location: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="New York, NY"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">MSP Provider (Optional)</label>
          <input
            type="text"
            value={data.mspProvider || ''}
            onChange={(e) => onChange({ mspProvider: e.target.value })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            placeholder="Your MSP provider name"
          />
        </div>
      </div>
    </div>
  );
}

function PreferencesStep({ data, onChange }: { data: Partial<UserProfile>; onChange: (data: Partial<UserProfile>) => void }) {
  const preferences = data.preferences || {
    theme: 'light' as const,
    notifications: {
      email: true,
      push: true,
      sms: false,
    },
    dashboard: {
      defaultView: 'overview' as const,
      refreshInterval: 30,
      showMetrics: true,
    },
    alerts: {
      autoAcknowledge: false,
      severityFilter: ['critical', 'high'],
      soundEnabled: true,
    },
  };
  
  const updatePreferences = (updates: Partial<UserProfile['preferences']>) => {
    onChange({
      preferences: { ...preferences, ...updates }
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Preferences & Settings</h2>
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Dashboard Settings</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Default View</label>
              <select
                value={preferences.dashboard?.defaultView || 'overview'}
                onChange={(e) => updatePreferences({ 
                  dashboard: { 
                    ...preferences.dashboard, 
                    defaultView: e.target.value as any 
                  } 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value="overview">Overview</option>
                <option value="alerts">Alerts</option>
                <option value="devices">Devices</option>
                <option value="tickets">Tickets</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Refresh Interval (seconds)</label>
              <select
                value={preferences.dashboard?.refreshInterval || 30}
                onChange={(e) => updatePreferences({ 
                  dashboard: { 
                    ...preferences.dashboard, 
                    refreshInterval: parseInt(e.target.value) 
                  } 
                })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              >
                <option value={15}>15 seconds</option>
                <option value={30}>30 seconds</option>
                <option value={60}>1 minute</option>
                <option value={300}>5 minutes</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Notification Preferences</h3>
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications?.email || true}
                onChange={(e) => updatePreferences({
                  notifications: { 
                    ...preferences.notifications, 
                    email: e.target.checked 
                  }
                })}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="ml-2 text-sm text-gray-700">Email notifications</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.notifications?.push || true}
                onChange={(e) => updatePreferences({
                  notifications: { 
                    ...preferences.notifications, 
                    push: e.target.checked 
                  }
                })}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="ml-2 text-sm text-gray-700">Push notifications</span>
            </label>
            
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={preferences.alerts?.soundEnabled || true}
                onChange={(e) => updatePreferences({
                  alerts: { 
                    ...preferences.alerts, 
                    soundEnabled: e.target.checked 
                  }
                })}
                className="rounded border-gray-300 text-primary focus:ring-primary"
              />
              <span className="ml-2 text-sm text-gray-700">Sound alerts</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}

function IntegrationStep({ data, onChange }: { data: Partial<CompanySettings>; onChange: (data: Partial<CompanySettings>) => void }) {
  const integrations = data.integrations || {
    rmm: null,
    psa: null,
    monitoring: null,
    backup: null
  };
  
  const updateIntegrations = (updates: Partial<CompanySettings['integrations']>) => {
    onChange({
      integrations: { ...integrations, ...updates }
    });
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Integration Setup</h2>
      <p className="text-gray-600 mb-6">
        Connect your existing tools to get the most out of UltraOps. You can set these up later if needed.
      </p>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">RMM Tool</label>
          <select
            value={integrations.rmm || ''}
            onChange={(e) => updateIntegrations({ rmm: e.target.value || null })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Select RMM Tool</option>
            <option value="connectwise-automate">ConnectWise Automate</option>
            <option value="ninja-rmm">NinjaRMM</option>
            <option value="kaseya-vsa">Kaseya VSA</option>
            <option value="datto-rmm">Datto RMM</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">PSA Tool</label>
          <select
            value={integrations.psa || ''}
            onChange={(e) => updateIntegrations({ psa: e.target.value || null })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Select PSA Tool</option>
            <option value="connectwise-manage">ConnectWise Manage</option>
            <option value="autotask">Autotask</option>
            <option value="freshservice">Freshservice</option>
            <option value="servicenow">ServiceNow</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Monitoring Tool</label>
          <select
            value={integrations.monitoring || ''}
            onChange={(e) => updateIntegrations({ monitoring: e.target.value || null })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Select Monitoring Tool</option>
            <option value="prtg">PRTG</option>
            <option value="solarwinds">SolarWinds</option>
            <option value="nagios">Nagios</option>
            <option value="datadog">Datadog</option>
            <option value="other">Other</option>
          </select>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Backup Solution</label>
          <select
            value={integrations.backup || ''}
            onChange={(e) => updateIntegrations({ backup: e.target.value || null })}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="">Select Backup Solution</option>
            <option value="veeam">Veeam</option>
            <option value="acronis">Acronis</option>
            <option value="carbonite">Carbonite</option>
            <option value="datto">Datto</option>
            <option value="other">Other</option>
          </select>
        </div>
      </div>
      
      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-800">
          <strong>Note:</strong> Integration setup can be completed later from the Settings page. 
          The AI Co-Pilot will work with mock data until integrations are configured.
        </p>
      </div>
    </div>
  );
}
