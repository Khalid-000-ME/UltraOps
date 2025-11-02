'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bot, MessageSquare, AlertTriangle, Ticket, Server, FileCode, Database } from 'lucide-react';
import { OnboardingManager } from '../lib/onboarding';

export default function Home() {
  const router = useRouter();

  // Check onboarding status and redirect accordingly
  useEffect(() => {
    const isOnboardingComplete = OnboardingManager.isOnboardingComplete();
    
    const timer = setTimeout(() => {
      if (isOnboardingComplete) {
        router.push('/dashboard');
      } else {
        router.push('/onboarding');
      }
    }, 3000);

    return () => clearTimeout(timer);
  }, [router]);

  const handleGetStarted = () => {
    const isOnboardingComplete = OnboardingManager.isOnboardingComplete();
    if (isOnboardingComplete) {
      router.push('/dashboard');
    } else {
      router.push('/onboarding');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-gray-50 flex flex-col items-center justify-center p-8">
      <div className="max-w-4xl mx-auto text-center">
        {/* Logo and Title */}
        <div className="flex items-center justify-center gap-4 mb-8">
          <img 
            src="/ultra_ops_logo.png" 
            alt="UltraOps" 
            className="w-16 h-16 rounded-2xl"
          />
          <div>
            <h1 className="text-4xl font-bold text-text-primary">
              UltraOps
            </h1>
            <p className="text-lg text-text-secondary">
              Your Intelligent IT Operations Assistant
            </p>
          </div>
        </div>

        {/* Description */}
        <p className="text-xl text-text-secondary mb-12 max-w-2xl mx-auto">
          Streamline your MSP operations with AI-powered assistance for alerts, tickets, 
          monitoring, scripting, and knowledge management.
        </p>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-6 mb-12">
          <div className="bg-white rounded-lg p-6 shadow-sm border border-border">
            <AlertTriangle className="w-8 h-8 text-primary mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Alert Management</h3>
            <p className="text-sm text-text-secondary">
              Intelligent alert classification and correlation
            </p>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-border">
            <Ticket className="w-8 h-8 text-primary mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Ticket Support</h3>
            <p className="text-sm text-text-secondary">
              Automated categorization and solution suggestions
            </p>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-border">
            <Server className="w-8 h-8 text-primary mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Device Monitoring</h3>
            <p className="text-sm text-text-secondary">
              Real-time health checks and performance analysis
            </p>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-border">
            <FileCode className="w-8 h-8 text-primary mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Script Generation</h3>
            <p className="text-sm text-text-secondary">
              AI-powered PowerShell, Bash, and Python scripts
            </p>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-border">
            <Database className="w-8 h-8 text-primary mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Knowledge Base</h3>
            <p className="text-sm text-text-secondary">
              Intelligent search and documentation
            </p>
          </div>
          
          <div className="bg-white rounded-lg p-6 shadow-sm border border-border">
            <MessageSquare className="w-8 h-8 text-primary mb-3 mx-auto" />
            <h3 className="font-semibold mb-2">Chat Interface</h3>
            <p className="text-sm text-text-secondary">
              Natural language IT operations
            </p>
          </div>
        </div>

        {/* CTA Button */}
        <button
          onClick={handleGetStarted}
          className="bg-primary text-white px-8 py-4 rounded-lg text-lg font-semibold hover:bg-primary/90 transition-colors shadow-lg"
        >
          Get Started with AI Co-Pilot
        </button>

        {/* Auto-redirect notice */}
        <p className="text-sm text-text-secondary mt-6">
          Redirecting to chat interface in a few seconds...
        </p>
      </div>
    </div>
  );
}
