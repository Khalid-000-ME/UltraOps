/**
 * Type definitions for UltraOps
 */

export interface Alert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  source: string;
  timestamp: string;
  status: 'open' | 'acknowledged' | 'resolved';
  assignedTo?: string;
  correlatedAlerts?: string[];
  metrics?: Record<string, any>;
  tags?: string[];
  escalationLevel?: number;
  acknowledgedAt?: string | null;
  resolvedAt?: string | null;
  comments?: {
    id: string;
    author: string;
    content: string;
    timestamp: string;
  }[];
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  clientId: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
  suggestedSolutions?: string[];
  clientInfo?: {
    name: string;
    contact: string;
    phone: string;
    location: string;
  };
  timeTracking?: {
    estimatedHours: number;
    loggedHours: number;
    billableHours: number;
  };
  attachments?: {
    id: string;
    name: string;
    size: string;
    type: string;
  }[];
  comments?: {
    id: string;
    author: string;
    content: string;
    timestamp: string;
    internal: boolean;
  }[];
  relatedTickets?: string[];
  tags?: string[];
}

export interface Device {
  id: string;
  name: string;
  type: string;
  ipAddress: string;
  clientId: string;
  status: 'online' | 'offline' | 'warning';
  lastSeen: string;
  metrics: {
    cpu: number;
    memory: number;
    disk: number;
    network_in?: number;
    network_out?: number;
    uptime?: string;
    temperature?: number;
    load_average?: number;
  };
  services?: {
    name: string;
    status: 'running' | 'stopped' | 'error';
    port: number;
    pid: number | null;
  }[];
  alerts?: string[];
  specifications?: {
    os: string;
    kernel: string;
    architecture: string;
    processor: string;
    cores: number;
    ram: string;
    storage: string;
  };
  networkInterfaces?: {
    name: string;
    ip: string;
    mac: string;
    status: 'up' | 'down';
  }[];
  recentEvents?: {
    id: string;
    type: 'info' | 'warning' | 'error';
    message: string;
    timestamp: string;
  }[];
}

export interface Patch {
  id: string;
  name: string;
  description: string;
  severity: string;
  releaseDate: string;
  status: 'available' | 'scheduled' | 'deployed' | 'failed';
  affectedDevices: string[];
  riskScore: number;
}

export interface Asset {
  id: string;
  name: string;
  type: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  purchaseDate: string;
  warrantyExpiry: string;
  clientId: string;
  licenses: License[];
  eolDate?: string;
}

export interface License {
  id: string;
  name: string;
  type: string;
  expiryDate: string;
  quantity: number;
  used: number;
}

export interface Client {
  id: string;
  name: string;
  contact: string;
  sla: {
    responseTime: number;
    resolutionTime: number;
    uptime: number;
  };
  healthScore: number;
  devices: string[];
  tickets: string[];
}

export interface Invoice {
  id: string;
  clientId: string;
  period: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  lineItems: {
    description: string;
    quantity: number;
    rate: number;
    total: number;
  }[];
  dueDate: string;
}

export interface Script {
  id: string;
  name: string;
  description: string;
  language: 'powershell' | 'bash' | 'python';
  content: string;
  createdAt: string;
  lastExecuted?: string;
  tags: string[];
  executionCount?: number;
  author?: string;
  version?: string;
  parameters?: {
    name: string;
    type: string;
    required: boolean;
    default?: string;
    description: string;
  }[];
  executionHistory?: {
    id: string;
    executedBy: string;
    executedAt: string;
    status: 'success' | 'error' | 'running';
    duration: number;
    output: string;
    exitCode: number;
  }[];
  relatedScripts?: string[];
  category?: string;
  approvalRequired?: boolean;
  approvedBy?: string;
  approvedAt?: string;
}

export interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  componentId?: string;
  actions?: ComponentAction[];
}

export interface Conversation {
  id: string;
  messages: Message[];
  context: object;
  createdAt: string;
  updatedAt: string;
}

export interface ComponentAction {
  type: 'create_component';
  componentType: string;
  data: any;
  description: string;
}

export interface OrchestrationRequest {
  message: string;
  session_id: string;
  context?: Record<string, any>;
}

export interface OrchestrationResponse {
  response: string;
  agent_used: string;
  actions: ComponentAction[];
  timestamp: string;
}

export interface KnowledgeArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  created_at: string;
  view_count: number;
  helpful_count: number;
}
