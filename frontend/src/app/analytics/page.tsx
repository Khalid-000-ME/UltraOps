'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Users,
  Server,
  AlertTriangle,
  CheckCircle,
  Clock,
  Calendar,
  Download,
  Filter,
  RefreshCw,
  Eye,
  Target,
  Zap
} from 'lucide-react';

interface MetricData {
  label: string;
  value: number;
  change: number;
  trend: 'up' | 'down' | 'stable';
}

interface ChartDataPoint {
  date: string;
  alerts: number;
  tickets: number;
  devices: number;
  uptime: number;
}

// Mock data for demonstration
const mockMetrics: MetricData[] = [
  { label: 'Total Alerts', value: 1247, change: 12.5, trend: 'up' },
  { label: 'Active Tickets', value: 89, change: -8.2, trend: 'down' },
  { label: 'Devices Online', value: 456, change: 2.1, trend: 'up' },
  { label: 'System Uptime', value: 99.8, change: 0.3, trend: 'up' },
  { label: 'Response Time', value: 2.4, change: -15.6, trend: 'down' },
  { label: 'Resolution Rate', value: 94.2, change: 5.8, trend: 'up' },
];

const mockChartData: ChartDataPoint[] = [
  { date: '2024-10-01', alerts: 45, tickets: 12, devices: 450, uptime: 99.5 },
  { date: '2024-10-02', alerts: 52, tickets: 15, devices: 448, uptime: 99.2 },
  { date: '2024-10-03', alerts: 38, tickets: 8, devices: 452, uptime: 99.8 },
  { date: '2024-10-04', alerts: 61, tickets: 18, devices: 449, uptime: 99.1 },
  { date: '2024-10-05', alerts: 43, tickets: 11, devices: 455, uptime: 99.9 },
  { date: '2024-10-06', alerts: 29, tickets: 6, devices: 456, uptime: 99.7 },
  { date: '2024-10-07', alerts: 55, tickets: 14, devices: 454, uptime: 99.4 },
];

const alertsByCategory = [
  { category: 'Network', count: 324, percentage: 26 },
  { category: 'Server', count: 298, percentage: 24 },
  { category: 'Application', count: 267, percentage: 21 },
  { category: 'Security', count: 201, percentage: 16 },
  { category: 'Database', count: 157, percentage: 13 },
];

const ticketsByPriority = [
  { priority: 'Critical', count: 12, color: 'bg-red-500' },
  { priority: 'High', count: 28, color: 'bg-orange-500' },
  { priority: 'Medium', count: 34, color: 'bg-yellow-500' },
  { priority: 'Low', count: 15, color: 'bg-green-500' },
];

const devicePerformance = [
  { name: 'CPU Usage', value: 68, max: 100, color: 'bg-blue-500' },
  { name: 'Memory Usage', value: 72, max: 100, color: 'bg-purple-500' },
  { name: 'Disk Usage', value: 45, max: 100, color: 'bg-green-500' },
  { name: 'Network I/O', value: 34, max: 100, color: 'bg-orange-500' },
];

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [selectedMetric, setSelectedMetric] = useState<string>('alerts');
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 1000);
  };

  const exportData = () => {
    // Mock export functionality
    console.log('Exporting analytics data...');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Analytics Dashboard</h1>
          <p className="text-text-secondary">Performance metrics and insights</p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button
            onClick={exportData}
            className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {mockMetrics.map((metric, index) => (
          <div key={index} className="bg-white p-6 rounded-lg border border-border">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">{metric.label}</span>
              {metric.trend === 'up' ? (
                <TrendingUp className="w-4 h-4 text-green-500" />
              ) : metric.trend === 'down' ? (
                <TrendingDown className="w-4 h-4 text-red-500" />
              ) : (
                <Activity className="w-4 h-4 text-gray-500" />
              )}
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {metric.label.includes('Time') || metric.label.includes('Uptime') || metric.label.includes('Rate') 
                ? `${metric.value}${metric.label.includes('Time') && !metric.label.includes('Uptime') ? 's' : metric.label.includes('Uptime') || metric.label.includes('Rate') ? '%' : ''}`
                : metric.value.toLocaleString()
              }
            </div>
            <div className={`text-sm ${metric.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {metric.change > 0 ? '+' : ''}{metric.change}% vs last period
            </div>
          </div>
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend Chart */}
        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Trends Over Time</h2>
            <div className="flex gap-2">
              {['alerts', 'tickets', 'devices', 'uptime'].map((metric) => (
                <button
                  key={metric}
                  onClick={() => setSelectedMetric(metric)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                    selectedMetric === metric 
                      ? 'bg-primary text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {metric.charAt(0).toUpperCase() + metric.slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          {/* Simple Chart Visualization */}
          <div className="relative h-64">
            <div className="absolute inset-0 flex items-end justify-between px-2">
              {mockChartData.map((point, index) => {
                const value = point[selectedMetric as keyof ChartDataPoint] as number;
                const maxValue = Math.max(...mockChartData.map(p => p[selectedMetric as keyof ChartDataPoint] as number));
                const height = (value / maxValue) * 100;
                
                return (
                  <div key={index} className="flex flex-col items-center">
                    <div 
                      className="bg-primary rounded-t-lg w-8 transition-all duration-300 hover:bg-primary/80"
                      style={{ height: `${height}%` }}
                      title={`${new Date(point.date).toLocaleDateString()}: ${value}`}
                    />
                    <span className="text-xs text-gray-500 mt-2 transform rotate-45 origin-left">
                      {new Date(point.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Alerts by Category */}
        <div className="bg-white p-6 rounded-lg border border-border">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Alerts by Category</h2>
          <div className="space-y-4">
            {alertsByCategory.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 bg-primary rounded-full" style={{ backgroundColor: `hsl(${index * 60}, 70%, 50%)` }} />
                  <span className="text-sm font-medium text-gray-700">{item.category}</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-24 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all duration-300"
                      style={{ 
                        width: `${item.percentage}%`,
                        backgroundColor: `hsl(${index * 60}, 70%, 50%)`
                      }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 w-12 text-right">{item.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additional Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ticket Priority Distribution */}
        <div className="bg-white p-6 rounded-lg border border-border">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Ticket Priority</h2>
          <div className="space-y-3">
            {ticketsByPriority.map((item, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm font-medium text-gray-700">{item.priority}</span>
                </div>
                <span className="text-sm text-gray-600">{item.count}</span>
              </div>
            ))}
          </div>
          
          {/* Simple Donut Chart Representation */}
          <div className="mt-6 flex justify-center">
            <div className="relative w-32 h-32">
              <div className="absolute inset-0 rounded-full border-8 border-gray-200" />
              {ticketsByPriority.map((item, index) => {
                const total = ticketsByPriority.reduce((sum, t) => sum + t.count, 0);
                const percentage = (item.count / total) * 100;
                return (
                  <div
                    key={index}
                    className={`absolute inset-0 rounded-full border-8 ${item.color.replace('bg-', 'border-')} opacity-80`}
                    style={{
                      clipPath: `polygon(50% 50%, 50% 0%, ${50 + percentage}% 0%, ${50 + percentage}% 100%, 50% 100%)`
                    }}
                  />
                );
              })}
              <div className="absolute inset-4 bg-white rounded-full flex items-center justify-center">
                <span className="text-lg font-bold text-gray-900">{ticketsByPriority.reduce((sum, t) => sum + t.count, 0)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Device Performance */}
        <div className="bg-white p-6 rounded-lg border border-border">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">System Performance</h2>
          <div className="space-y-4">
            {devicePerformance.map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-700">{item.name}</span>
                  <span className="text-sm text-gray-600">{item.value}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-300 ${item.color}`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className="bg-white p-6 rounded-lg border border-border">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Quick Stats</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Eye className="w-5 h-5 text-blue-600" />
                <span className="text-sm font-medium text-blue-900">Monitoring Coverage</span>
              </div>
              <span className="text-sm font-bold text-blue-900">98.5%</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Target className="w-5 h-5 text-green-600" />
                <span className="text-sm font-medium text-green-900">SLA Compliance</span>
              </div>
              <span className="text-sm font-bold text-green-900">96.2%</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium text-purple-900">Automation Rate</span>
              </div>
              <span className="text-sm font-bold text-purple-900">87.3%</span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Clock className="w-5 h-5 text-orange-600" />
                <span className="text-sm font-medium text-orange-900">Avg Response Time</span>
              </div>
              <span className="text-sm font-bold text-orange-900">2.4s</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg border border-border p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h2>
        <div className="space-y-4">
          {[
            { time: '2 minutes ago', action: 'Critical alert resolved', type: 'success', icon: CheckCircle },
            { time: '15 minutes ago', action: 'New device added to monitoring', type: 'info', icon: Server },
            { time: '1 hour ago', action: 'High priority ticket created', type: 'warning', icon: AlertTriangle },
            { time: '2 hours ago', action: 'System maintenance completed', type: 'success', icon: CheckCircle },
            { time: '4 hours ago', action: 'Performance threshold exceeded', type: 'warning', icon: TrendingUp },
          ].map((activity, index) => {
            const Icon = activity.icon;
            const colorClasses = {
              success: 'text-green-600 bg-green-100',
              warning: 'text-orange-600 bg-orange-100',
              info: 'text-blue-600 bg-blue-100',
            };
            
            return (
              <div key={index} className="flex items-center gap-4 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                <div className={`p-2 rounded-full ${colorClasses[activity.type as keyof typeof colorClasses]}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{activity.action}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
