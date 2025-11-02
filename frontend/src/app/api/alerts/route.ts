import { NextRequest, NextResponse } from 'next/server';
import { Alert } from '@/lib/types';

// Sample alert data
const sampleAlerts: Alert[] = [
  {
    id: "alert-001",
    severity: "critical",
    title: "Database Connection Pool Exhausted",
    description: "Connection pool has reached maximum capacity on prod-db-01",
    source: "prod-db-01",
    timestamp: "2025-01-15T10:30:00Z",
    status: "open",
    correlatedAlerts: ["alert-002"],
    metrics: { connections: 100, max_connections: 100 }
  },
  {
    id: "alert-002", 
    severity: "high",
    title: "High Memory Usage",
    description: "Memory usage at 92% on prod-db-01",
    source: "prod-db-01",
    timestamp: "2025-01-15T10:25:00Z",
    status: "open",
    correlatedAlerts: ["alert-001"],
    metrics: { memory_usage: 92, threshold: 85 }
  },
  {
    id: "alert-003",
    severity: "medium", 
    title: "Disk Space Warning",
    description: "Disk usage at 78% on web-server-02",
    source: "web-server-02",
    timestamp: "2025-01-15T09:45:00Z",
    status: "acknowledged",
    correlatedAlerts: [],
    metrics: { disk_usage: 78, threshold: 75 }
  },
  {
    id: "alert-004",
    severity: "low",
    title: "Certificate Expiring Soon",
    description: "SSL certificate expires in 30 days for api.company.com",
    source: "certificate-monitor",
    timestamp: "2025-01-15T08:00:00Z", 
    status: "open",
    correlatedAlerts: [],
    metrics: { days_until_expiry: 30 }
  }
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const severity = searchParams.get('severity');
  const status = searchParams.get('status');
  const limit = parseInt(searchParams.get('limit') || '10');

  let filteredAlerts = [...sampleAlerts];

  // Apply filters
  if (severity) {
    filteredAlerts = filteredAlerts.filter(alert => alert.severity === severity);
  }
  
  if (status) {
    filteredAlerts = filteredAlerts.filter(alert => alert.status === status);
  }

  // Apply limit
  filteredAlerts = filteredAlerts.slice(0, limit);

  // Calculate statistics
  const stats = {
    total: sampleAlerts.length,
    filtered: filteredAlerts.length,
    by_severity: {
      critical: sampleAlerts.filter(a => a.severity === 'critical').length,
      high: sampleAlerts.filter(a => a.severity === 'high').length,
      medium: sampleAlerts.filter(a => a.severity === 'medium').length,
      low: sampleAlerts.filter(a => a.severity === 'low').length,
    },
    by_status: {
      open: sampleAlerts.filter(a => a.status === 'open').length,
      acknowledged: sampleAlerts.filter(a => a.status === 'acknowledged').length,
      resolved: sampleAlerts.filter(a => a.status === 'resolved').length,
    }
  };

  return NextResponse.json({
    alerts: filteredAlerts,
    statistics: stats,
    timestamp: new Date().toISOString()
  });
}
