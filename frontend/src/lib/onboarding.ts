// Onboarding and user data management

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'technician' | 'manager' | 'viewer';
  company: string;
  department?: string;
  timezone: string;
  preferences: {
    theme: 'light' | 'dark' | 'auto';
    notifications: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    dashboard: {
      defaultView: 'overview' | 'alerts' | 'devices' | 'tickets';
      refreshInterval: number; // in seconds
      showMetrics: boolean;
    };
    alerts: {
      autoAcknowledge: boolean;
      severityFilter: string[];
      soundEnabled: boolean;
    };
  };
  onboardingCompleted: boolean;
  createdAt: string;
  lastLogin: string;
}

export interface CompanySettings {
  id: string;
  name: string;
  industry: string;
  size: 'small' | 'medium' | 'large' | 'enterprise';
  location: string;
  timezone: string;
  mspProvider?: string;
  integrations: {
    rmm: string | null;
    psa: string | null;
    monitoring: string | null;
    backup: string | null;
  };
  alertingRules: {
    criticalEscalation: number; // minutes
    businessHours: {
      start: string;
      end: string;
      days: number[];
    };
    afterHoursContact: string;
  };
}

export interface OnboardingData {
  step: number;
  totalSteps: number;
  userProfile: Partial<UserProfile>;
  companySettings: Partial<CompanySettings>;
  completedSteps: number[];
}

const STORAGE_KEYS = {
  USER_PROFILE: 'msp_copilot_user_profile',
  COMPANY_SETTINGS: 'msp_copilot_company_settings',
  ONBOARDING_DATA: 'msp_copilot_onboarding_data',
} as const;

export class OnboardingManager {
  static getUserProfile(): UserProfile | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading user profile:', error);
      return null;
    }
  }

  static saveUserProfile(profile: UserProfile): void {
    try {
      localStorage.setItem(STORAGE_KEYS.USER_PROFILE, JSON.stringify(profile));
    } catch (error) {
      console.error('Error saving user profile:', error);
    }
  }

  static getCompanySettings(): CompanySettings | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.COMPANY_SETTINGS);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading company settings:', error);
      return null;
    }
  }

  static saveCompanySettings(settings: CompanySettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPANY_SETTINGS, JSON.stringify(settings));
    } catch (error) {
      console.error('Error saving company settings:', error);
    }
  }

  static getOnboardingData(): OnboardingData | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.ONBOARDING_DATA);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Error reading onboarding data:', error);
      return null;
    }
  }

  static saveOnboardingData(data: OnboardingData): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ONBOARDING_DATA, JSON.stringify(data));
    } catch (error) {
      console.error('Error saving onboarding data:', error);
    }
  }

  static isOnboardingComplete(): boolean {
    const profile = this.getUserProfile();
    return profile?.onboardingCompleted || false;
  }

  static completeOnboarding(): void {
    const profile = this.getUserProfile();
    if (profile) {
      profile.onboardingCompleted = true;
      profile.lastLogin = new Date().toISOString();
      this.saveUserProfile(profile);
    }
    
    // Clear onboarding data
    localStorage.removeItem(STORAGE_KEYS.ONBOARDING_DATA);
  }

  static initializeOnboarding(): OnboardingData {
    const initialData: OnboardingData = {
      step: 1,
      totalSteps: 5,
      userProfile: {},
      companySettings: {},
      completedSteps: [],
    };
    
    this.saveOnboardingData(initialData);
    return initialData;
  }

  static updateOnboardingStep(step: number, data: Partial<OnboardingData>): void {
    const currentData = this.getOnboardingData() || this.initializeOnboarding();
    
    const updatedData: OnboardingData = {
      ...currentData,
      ...data,
      step,
      completedSteps: [...new Set([...currentData.completedSteps, step - 1])].filter(s => s > 0),
    };
    
    this.saveOnboardingData(updatedData);
  }

  static createDefaultUserProfile(userData: Partial<UserProfile>): UserProfile {
    return {
      id: `user_${Date.now()}`,
      name: userData.name || '',
      email: userData.email || '',
      role: userData.role || 'technician',
      company: userData.company || '',
      department: userData.department,
      timezone: userData.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      preferences: {
        theme: 'light',
        notifications: {
          email: true,
          push: true,
          sms: false,
        },
        dashboard: {
          defaultView: 'overview',
          refreshInterval: 30,
          showMetrics: true,
        },
        alerts: {
          autoAcknowledge: false,
          severityFilter: ['critical', 'high'],
          soundEnabled: true,
        },
      },
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
    };
  }

  static createDefaultCompanySettings(companyData: Partial<CompanySettings>): CompanySettings {
    return {
      id: `company_${Date.now()}`,
      name: companyData.name || '',
      industry: companyData.industry || '',
      size: companyData.size || 'medium',
      location: companyData.location || '',
      timezone: companyData.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
      mspProvider: companyData.mspProvider,
      integrations: {
        rmm: null,
        psa: null,
        monitoring: null,
        backup: null,
      },
      alertingRules: {
        criticalEscalation: 15,
        businessHours: {
          start: '09:00',
          end: '17:00',
          days: [1, 2, 3, 4, 5], // Monday to Friday
        },
        afterHoursContact: '',
      },
    };
  }

  static clearAllData(): void {
    localStorage.removeItem(STORAGE_KEYS.USER_PROFILE);
    localStorage.removeItem(STORAGE_KEYS.COMPANY_SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.ONBOARDING_DATA);
  }

  // Utility methods for getting user context in components
  static getUserContext() {
    const profile = this.getUserProfile();
    const company = this.getCompanySettings();
    
    return {
      user: profile,
      company,
      isAuthenticated: !!profile,
      isOnboardingComplete: this.isOnboardingComplete(),
    };
  }

  static updateUserPreferences(preferences: Partial<UserProfile['preferences']>): void {
    const profile = this.getUserProfile();
    if (profile) {
      profile.preferences = { ...profile.preferences, ...preferences };
      this.saveUserProfile(profile);
    }
  }

  static updateCompanyIntegrations(integrations: Partial<CompanySettings['integrations']>): void {
    const settings = this.getCompanySettings();
    if (settings) {
      settings.integrations = { ...settings.integrations, ...integrations };
      this.saveCompanySettings(settings);
    }
  }
}
