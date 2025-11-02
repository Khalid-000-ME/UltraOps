'use client';

import { useState, useEffect } from 'react';
import { 
  AlertTriangle, 
  Server, 
  Ticket, 
  TrendingUp, 
  Users, 
  Activity,
  Clock,
  CheckCircle,
  XCircle,
  Eye
} from 'lucide-react';
import { OnboardingManager } from '../../lib/onboarding';
import Link from 'next/link';

export default function DashboardPage() {
  const [userContext, setUserContext] = useState<any>(null);

  useEffect(() => {
    const context = OnboardingManager.getUserContext();
    setUserContext(context);
  }, []);

  if (!userContext) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  const { user, company } = userContext;

  // Mock dashboard data
  const dashboardStats = {
    alerts: {
      total: 23,
      critical: 3,
      high: 7,
      medium: 9,
      low: 4,
      trend: '+12%'
    },
    devices: {
      total: 156,
      online: 142,
      warning: 8,
      offline: 6,
      trend: '+2%'
    },
    tickets: {
      total: 45,
      open: 12,
      inProgress: 18,
      resolved: 15,
      trend: '-8%'
    },
    performance: {
      avgCpu: 67,
      avgMemory: 74,
      avgDisk: 82,
      uptime: 99.2
    }
  };

  const recentAlerts = [
    {
      id: 1,
      title: 'Database Connection Failed',
      severity: 'critical',
      source: 'DB-PROD-01',
      time: '2 minutes ago'
    },
    {
      id: 2,
      title: 'High CPU Usage',
      severity: 'high',
      source: 'WEB-PROD-03',
      time: '5 minutes ago'
    },
    {
      id: 3,
      title: 'Disk Space Warning',
      severity: 'medium',
      source: 'FILE-PROD-02',
      time: '12 minutes ago'
    }
  ];

  const recentTickets = [
    {
      id: 1,
      title: 'Email server not responding',
      priority: 'urgent',
      client: 'Acme Corp',
      status: 'in-progress'
    },
    {
      id: 2,
      title: 'Printer connectivity issues',
      priority: 'normal',
      client: 'Tech Solutions',
      status: 'open'
    },
    {
      id: 3,
      title: 'VPN access problems',
      priority: 'high',
      client: 'Digital Agency',
      status: 'resolved'
    }
  ];

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-primary to-primary/80 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">
              Welcome back, {user?.name || 'User'}! 👋
            </h1>
            <p className="text-white/90">
              {company?.name && `${company.name} • `}
              {user?.role && user.role.charAt(0).toUpperCase() + user.role.slice(1)}
            </p>
          </div>
          <div className="text-right">
            <div className="text-sm text-white/80">Last login</div>
            <div className="text-white">
              {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Today'}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Link href="/alerts" className="block">
          <div className="bg-white p-6 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.alerts.total}</p>
                <p className="text-xs text-red-600">{dashboardStats.alerts.critical} Critical</p>
              </div>
              <div className="p-3 bg-red-100 rounded-lg">
                <AlertTriangle className="w-6 h-6 text-red-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">{dashboardStats.alerts.trend}</span>
              <span className="text-gray-500 ml-1">from last week</span>
            </div>
          </div>
        </Link>

        <Link href="/devices" className="block">
          <div className="bg-white p-6 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Devices</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.devices.total}</p>
                <p className="text-xs text-green-600">{dashboardStats.devices.online} Online</p>
              </div>
              <div className="p-3 bg-blue-100 rounded-lg">
                <Server className="w-6 h-6 text-blue-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-green-600">{dashboardStats.devices.trend}</span>
              <span className="text-gray-500 ml-1">from last week</span>
            </div>
          </div>
        </Link>

        <Link href="/tickets" className="block">
          <div className="bg-white p-6 rounded-lg border border-border hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Open Tickets</p>
                <p className="text-2xl font-bold text-gray-900">{dashboardStats.tickets.total}</p>
                <p className="text-xs text-yellow-600">{dashboardStats.tickets.inProgress} In Progress</p>
              </div>
              <div className="p-3 bg-yellow-100 rounded-lg">
                <Ticket className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
            <div className="mt-4 flex items-center text-sm">
              <TrendingUp className="w-4 h-4 text-red-500 mr-1 rotate-180" />
              <span className="text-red-600">{dashboardStats.tickets.trend}</span>
              <span className="text-gray-500 ml-1">from last week</span>
            </div>
          </div>
        </Link>

        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">System Health</p>
              <p className="text-2xl font-bold text-gray-900">{dashboardStats.performance.uptime}%</p>
              <p className="text-xs text-green-600">Uptime</p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Overall Performance</span>
              <span>Good</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg CPU Usage</h3>
            <div className="text-2xl font-bold text-blue-600">{dashboardStats.performance.avgCpu}%</div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-500 h-3 rounded-full" 
              style={{ width: `${dashboardStats.performance.avgCpu}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg Memory</h3>
            <div className="text-2xl font-bold text-purple-600">{dashboardStats.performance.avgMemory}%</div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-purple-500 h-3 rounded-full" 
              style={{ width: `${dashboardStats.performance.avgMemory}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Avg Disk Usage</h3>
            <div className="text-2xl font-bold text-orange-600">{dashboardStats.performance.avgDisk}%</div>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-orange-500 h-3 rounded-full" 
              style={{ width: `${dashboardStats.performance.avgDisk}%` }}
            ></div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Network Health</h3>
            <div className="text-2xl font-bold text-green-600">Good</div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm text-gray-600">All systems operational</span>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Alerts */}
        <div className="bg-white rounded-lg border border-border">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Alerts</h3>
              <Link href="/alerts" className="text-sm text-primary hover:text-primary/80">
                View All
              </Link>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    alert.severity === 'critical' ? 'bg-red-500' :
                    alert.severity === 'high' ? 'bg-orange-500' :
                    'bg-yellow-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{alert.title}</p>
                    <p className="text-xs text-gray-500">{alert.source}</p>
                  </div>
                </div>
                <div className="text-xs text-gray-500">{alert.time}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Tickets */}
        <div className="bg-white rounded-lg border border-border">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Recent Tickets</h3>
              <Link href="/tickets" className="text-sm text-primary hover:text-primary/80">
                View All
              </Link>
            </div>
          </div>
          <div className="p-6 space-y-4">
            {recentTickets.map((ticket) => (
              <div key={ticket.id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`w-3 h-3 rounded-full ${
                    ticket.status === 'resolved' ? 'bg-green-500' :
                    ticket.status === 'in-progress' ? 'bg-blue-500' :
                    'bg-gray-500'
                  }`}></div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{ticket.title}</p>
                    <p className="text-xs text-gray-500">{ticket.client}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  ticket.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                  ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {ticket.priority}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg border border-border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link href="/alerts" className="flex items-center space-x-3 p-4 bg-red-50 rounded-lg hover:bg-red-100 transition-colors">
            <AlertTriangle className="w-6 h-6 text-red-600" />
            <span className="font-medium text-red-900">View Alerts</span>
          </Link>
          
          <Link href="/devices" className="flex items-center space-x-3 p-4 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors">
            <Server className="w-6 h-6 text-blue-600" />
            <span className="font-medium text-blue-900">Monitor Devices</span>
          </Link>
          
          <Link href="/tickets" className="flex items-center space-x-3 p-4 bg-yellow-50 rounded-lg hover:bg-yellow-100 transition-colors">
            <Ticket className="w-6 h-6 text-yellow-600" />
            <span className="font-medium text-yellow-900">Manage Tickets</span>
          </Link>
          
          <Link href="/scripts" className="flex items-center space-x-3 p-4 bg-green-50 rounded-lg hover:bg-green-100 transition-colors">
            <Activity className="w-6 h-6 text-green-600" />
            <span className="font-medium text-green-900">Run Scripts</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
