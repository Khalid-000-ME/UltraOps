'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Server, 
  Cpu, 
  MemoryStick, 
  HardDrive, 
  Wifi, 
  Activity,
  RefreshCw,
  Settings,
  Terminal,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { Device } from '../../../lib/types';

// Mock data - in real app, this would come from API
const mockDevice: Device = {
  id: 'device-001',
  name: 'WEB-PROD-01',
  type: 'Web Server',
  ipAddress: '192.168.1.100',
  clientId: 'client-001',
  status: 'online',
  lastSeen: '2024-11-02T20:35:00Z',
  metrics: {
    cpu: 45,
    memory: 67,
    disk: 78,
    network_in: 1024,
    network_out: 2048,
    uptime: '15 days, 6 hours',
    temperature: 42,
    load_average: 1.2
  },
  services: [
    { name: 'nginx', status: 'running', port: 80, pid: 1234 },
    { name: 'php-fpm', status: 'running', port: 9000, pid: 5678 },
    { name: 'mysql', status: 'running', port: 3306, pid: 9012 },
    { name: 'redis', status: 'stopped', port: 6379, pid: null }
  ],
  alerts: ['alert-002'],
  specifications: {
    os: 'Ubuntu 22.04 LTS',
    kernel: '5.15.0-91-generic',
    architecture: 'x86_64',
    processor: 'Intel Xeon E5-2686 v4',
    cores: 4,
    ram: '16 GB',
    storage: '100 GB SSD'
  },
  networkInterfaces: [
    { name: 'eth0', ip: '192.168.1.100', mac: '02:42:ac:11:00:02', status: 'up' },
    { name: 'lo', ip: '127.0.0.1', mac: '00:00:00:00:00:00', status: 'up' }
  ],
  recentEvents: [
    {
      id: 'event-1',
      type: 'info',
      message: 'System backup completed successfully',
      timestamp: '2024-11-02T19:00:00Z'
    },
    {
      id: 'event-2',
      type: 'warning',
      message: 'High CPU usage detected (>80%)',
      timestamp: '2024-11-02T18:30:00Z'
    },
    {
      id: 'event-3',
      type: 'info',
      message: 'Service nginx restarted',
      timestamp: '2024-11-02T17:45:00Z'
    }
  ]
};

const statusColors = {
  online: 'bg-green-100 text-green-800 border-green-200',
  warning: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  offline: 'bg-red-100 text-red-800 border-red-200',
};

const statusIcons = {
  online: 'bg-green-500',
  warning: 'bg-yellow-500',
  offline: 'bg-red-500',
};

const serviceStatusColors = {
  running: 'bg-green-100 text-green-800',
  stopped: 'bg-red-100 text-red-800',
  error: 'bg-red-100 text-red-800',
};

export default function DeviceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [device, setDevice] = useState<Device | null>(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [selectedTab, setSelectedTab] = useState('overview');

  useEffect(() => {
    const fetchDevice = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      setDevice(mockDevice);
      setLoading(false);
    };

    fetchDevice();
  }, [params.id]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    // Simulate updated metrics
    if (device) {
      setDevice({
        ...device,
        metrics: {
          ...device.metrics,
          cpu: Math.floor(Math.random() * 100),
          memory: Math.floor(Math.random() * 100),
          disk: Math.floor(Math.random() * 100),
        },
        lastSeen: new Date().toISOString()
      });
    }
    setIsRefreshing(false);
  };

  const getMetricColor = (value: number) => {
    if (value >= 90) return 'text-red-600';
    if (value >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getMetricBgColor = (value: number) => {
    if (value >= 90) return 'bg-red-500';
    if (value >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!device) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Device Not Found</h1>
          <p className="text-gray-600 mb-6">The device you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => router.push('/devices')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Devices
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/devices')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-text-primary">{device.name}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[device.status]}`}>
              {device.status.toUpperCase()}
            </span>
            <div className={`w-3 h-3 rounded-full ${statusIcons[device.status]}`}></div>
          </div>
          <p className="text-text-secondary">{device.type} • {device.ipAddress}</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            <Settings className="w-4 h-4" />
            Configure
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['overview', 'services', 'network', 'events'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {selectedTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Metrics */}
          <div className="lg:col-span-2 space-y-6">
            {/* Performance Metrics */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-6">Performance Metrics</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* CPU */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-blue-600" />
                      <span className="font-medium text-gray-900">CPU Usage</span>
                    </div>
                    <span className={`text-lg font-bold ${getMetricColor(device.metrics.cpu)}`}>
                      {device.metrics.cpu}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${getMetricBgColor(device.metrics.cpu)}`}
                      style={{ width: `${device.metrics.cpu}%` }}
                    ></div>
                  </div>
                </div>

                {/* Memory */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MemoryStick className="w-5 h-5 text-purple-600" />
                      <span className="font-medium text-gray-900">Memory Usage</span>
                    </div>
                    <span className={`text-lg font-bold ${getMetricColor(device.metrics.memory)}`}>
                      {device.metrics.memory}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${getMetricBgColor(device.metrics.memory)}`}
                      style={{ width: `${device.metrics.memory}%` }}
                    ></div>
                  </div>
                </div>

                {/* Disk */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <HardDrive className="w-5 h-5 text-orange-600" />
                      <span className="font-medium text-gray-900">Disk Usage</span>
                    </div>
                    <span className={`text-lg font-bold ${getMetricColor(device.metrics.disk)}`}>
                      {device.metrics.disk}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full ${getMetricBgColor(device.metrics.disk)}`}
                      style={{ width: `${device.metrics.disk}%` }}
                    ></div>
                  </div>
                </div>

                {/* Network */}
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-2 mb-3">
                    <Wifi className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-gray-900">Network Activity</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">In:</span>
                      <span className="font-medium">{device.metrics.network_in} KB/s</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Out:</span>
                      <span className="font-medium">{device.metrics.network_out} KB/s</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* System Information */}
            {device.specifications && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">System Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(device.specifications).map(([key, value]) => (
                    <div key={key} className="flex justify-between py-2 border-b border-gray-100 last:border-0">
                      <span className="text-gray-600 capitalize">{key.replace('_', ' ')}:</span>
                      <span className="font-medium text-gray-900">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Stats */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Stats</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Status:</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[device.status]}`}>
                    {device.status}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Uptime:</span>
                  <span className="font-medium text-gray-900">{device.metrics.uptime}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Last Seen:</span>
                  <span className="font-medium text-gray-900">
                    {new Date(device.lastSeen).toLocaleString()}
                  </span>
                </div>
                {device.metrics.temperature && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Temperature:</span>
                    <span className="font-medium text-gray-900">{device.metrics.temperature}°C</span>
                  </div>
                )}
                {device.metrics.load_average && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Load Average:</span>
                    <span className="font-medium text-gray-900">{device.metrics.load_average}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button className="w-full flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors">
                  <Terminal className="w-4 h-4" />
                  Remote Access
                </button>
                <button className="w-full flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors">
                  <Activity className="w-4 h-4" />
                  Run Health Check
                </button>
                <button className="w-full flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-800 rounded-lg hover:bg-purple-200 transition-colors">
                  <RefreshCw className="w-4 h-4" />
                  Restart Services
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'services' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Running Services</h2>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Service</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Port</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">PID</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {device.services?.map((service, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {service.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${serviceStatusColors[service.status]}`}>
                        {service.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {service.port}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {service.pid || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-primary hover:text-primary/80 mr-3">
                        {service.status === 'running' ? 'Stop' : 'Start'}
                      </button>
                      <button className="text-gray-600 hover:text-gray-800">
                        Restart
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedTab === 'network' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Network Interfaces</h2>
          <div className="space-y-4">
            {device.networkInterfaces?.map((interface_, index) => (
              <div key={index} className="p-4 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-medium text-gray-900">{interface_.name}</h3>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    interface_.status === 'up' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                  }`}>
                    {interface_.status}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-600">IP Address:</span>
                    <span className="ml-2 font-medium">{interface_.ip}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">MAC Address:</span>
                    <span className="ml-2 font-medium">{interface_.mac}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {selectedTab === 'events' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Events</h2>
          <div className="space-y-4">
            {device.recentEvents?.map((event) => (
              <div key={event.id} className="flex items-start gap-3 p-4 border border-gray-200 rounded-lg">
                <div className={`p-1 rounded-full ${
                  event.type === 'error' ? 'bg-red-100' :
                  event.type === 'warning' ? 'bg-yellow-100' :
                  'bg-blue-100'
                }`}>
                  {event.type === 'error' ? (
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                  ) : event.type === 'warning' ? (
                    <AlertTriangle className="w-4 h-4 text-yellow-600" />
                  ) : (
                    <CheckCircle className="w-4 h-4 text-blue-600" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-gray-900">{event.message}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(event.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
