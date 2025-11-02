/**
 * API Client for UltraOps
 */

import { OrchestrationRequest, OrchestrationResponse } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`API call failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request to ${endpoint} failed:`, error);
      throw error;
    }
  }

  // Main orchestration endpoint
  async orchestrate(request: OrchestrationRequest): Promise<OrchestrationResponse> {
    return this.request<OrchestrationResponse>('/orchestrate', {
      method: 'POST',
      body: JSON.stringify(request),
    });
  }

  // Session management
  async createSession(): Promise<{ session_id: string }> {
    return this.request<{ session_id: string }>('/session/create', {
      method: 'POST',
    });
  }

  async getSession(sessionId: string): Promise<any> {
    return this.request(`/session/${sessionId}`);
  }

  async deleteSession(sessionId: string): Promise<{ success: boolean }> {
    return this.request<{ success: boolean }>(`/session/${sessionId}`, {
      method: 'DELETE',
    });
  }

  // Direct agent endpoints
  async analyzeAlert(alertData: any): Promise<any> {
    return this.request('/agents/alert/analyze', {
      method: 'POST',
      body: JSON.stringify(alertData),
    });
  }

  async categorizeTicket(ticketContent: string): Promise<any> {
    return this.request('/agents/ticket/categorize', {
      method: 'POST',
      body: JSON.stringify({ ticket_content: ticketContent }),
    });
  }

  async monitorDevice(deviceId: string): Promise<any> {
    return this.request('/agents/rmm/monitor', {
      method: 'POST',
      body: JSON.stringify({ device_id: deviceId }),
    });
  }

  async generateScript(description: string, language: string): Promise<any> {
    return this.request('/agents/scripting/generate', {
      method: 'POST',
      body: JSON.stringify({ description, language }),
    });
  }

  async searchKnowledge(query: string, topK: number = 5): Promise<any> {
    return this.request('/agents/knowledge/search', {
      method: 'POST',
      body: JSON.stringify({ query, top_k: topK }),
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string; timestamp: string }> {
    return this.request<{ status: string; timestamp: string }>('/health');
  }
}

export const apiClient = new ApiClient();
export default apiClient;
