/**
 * LocalStorage Management for UltraOps
 */

export const StorageKeys = {
  ALERTS: 'msp_alerts',
  TICKETS: 'msp_tickets',
  DEVICES: 'msp_devices',
  PATCHES: 'msp_patches',
  ASSETS: 'msp_assets',
  CLIENTS: 'msp_clients',
  INVOICES: 'msp_invoices',
  SCRIPTS: 'msp_scripts',
  CONVERSATIONS: 'msp_conversations',
  KNOWLEDGE: 'msp_knowledge',
} as const;

export class StorageManager {
  static get<T>(key: string): T | null {
    if (typeof window === 'undefined') return null;
    
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return null;
    }
  }

  static set<T>(key: string, value: T): boolean {
    if (typeof window === 'undefined') return false;
    
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error writing ${key} to localStorage:`, error);
      return false;
    }
  }

  static remove(key: string): boolean {
    if (typeof window === 'undefined') return false;
    
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
      return false;
    }
  }

  static clear(): boolean {
    if (typeof window === 'undefined') return false;
    
    try {
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  static exportData(): object {
    const data: Record<string, any> = {};
    
    Object.values(StorageKeys).forEach(key => {
      data[key] = this.get(key);
    });
    
    return data;
  }

  static importData(data: Record<string, any>): boolean {
    try {
      Object.entries(data).forEach(([key, value]) => {
        this.set(key, value);
      });
      return true;
    } catch (error) {
      console.error('Error importing data:', error);
      return false;
    }
  }
}
