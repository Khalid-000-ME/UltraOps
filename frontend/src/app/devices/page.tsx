'use client';

import { useState, useEffect } from 'react';
import { 
  Server, 
  Search, 
  Plus, 
  Eye, 
  Play,
  Pause,
  RefreshCw,
  Cpu,
  HardDrive,
  MemoryStick,
  Wifi,
  Monitor,
  Activity
} from 'lucide-react';
import { Device } from '../../lib/types';

// Mock data for demonstration
const mockDevices: Device[] = [
  {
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
      uptime: '15 days, 6 hours'
    },
    services: [
      { name: 'nginx', status: 'running', port: 80, pid: 1234 },
      { name: 'php-fpm', status: 'running', port: 9000, pid: 5678 },
      { name: 'mysql', status: 'running', port: 3306, pid: 9012 }
    ],
    alerts: ['alert-002']
  },
  {
    id: 'device-002',
    name: 'DB-PROD-01',
    type: 'Database Server',
    ipAddress: '192.168.1.101',
    clientId: 'client-001',
    status: 'warning',
    lastSeen: '2024-11-02T20:34:00Z',
    metrics: {
      cpu: 89,
      memory: 92,
      disk: 65,
      network_in: 512,
      network_out: 1024,
      uptime: '22 days, 3 hours'
    },
    services: [
      { name: 'postgresql', status: 'running', port: 5432, pid: 2345 },
      { name: 'redis', status: 'running', port: 6379, pid: 3456 },
      { name: 'backup-agent', status: 'stopped', port: 8080, pid: null }
    ],
    alerts: ['alert-001']
  },
  {
    id: 'device-003',
    name: 'FILE-PROD-02',
    type: 'File Server',
    ipAddress: '192.168.1.102',
    clientId: 'client-002',
    status: 'online',
    lastSeen: '2024-11-02T20:35:00Z',
    metrics: {
      cpu: 23,
      memory: 45,
      disk: 85,
      network_in: 2048,
      network_out: 4096,
      uptime: '8 days, 12 hours'
    },
    services: [
      { name: 'samba', status: 'running', port: 445, pid: 4567 },
      { name: 'nfs', status: 'running', port: 2049, pid: 5678 },
      { name: 'backup-client', status: 'running', port: 9090, pid: 6789 }
    ],
    alerts: ['alert-003']
  },
  {
    id: 'device-004',
    name: 'ROUTER-01',
    type: 'Network Router',
    ipAddress: '192.168.1.1',
    clientId: 'client-001',
    status: 'offline',
    lastSeen: '2024-11-02T19:45:00Z',
    metrics: {
      cpu: 0,
      memory: 0,
      disk: 0,
      network_in: 0,
      network_out: 0,
      uptime: '0 minutes'
    },
    services: [],
    alerts: ['alert-004']
  }
];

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

export default function DevicesPage() {
  const [devices, setDevices] = useState<Device[]>(mockDevices);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const filteredDevices = devices.filter(device => {
    const matchesSearch = !searchTerm || 
      device.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      device.ipAddress.includes(searchTerm);
    
    const matchesStatus = !selectedStatus || device.status === selectedStatus;
    
    return matchesSearch && matchesStatus;
  });

  const deviceStats = {
    total: devices.length,
    online: devices.filter(d => d.status === 'online').length,
    warning: devices.filter(d => d.status === 'warning').length,
    offline: devices.filter(d => d.status === 'offline').length,
    avgCpu: Math.round(devices.reduce((sum, d) => sum + d.metrics.cpu, 0) / devices.length),
    avgMemory: Math.round(devices.reduce((sum, d) => sum + d.metrics.memory, 0) / devices.length),
    avgDisk: Math.round(devices.reduce((sum, d) => sum + d.metrics.disk, 0) / devices.length),
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const getMetricColor = (value: number, type: 'cpu' | 'memory' | 'disk') => {
    if (value >= 90) return 'text-red-600';
    if (value >= 75) return 'text-yellow-600';
    return 'text-green-600';
  };

  const getMetricBgColor = (value: number) => {
    if (value >= 90) return 'bg-red-500';
    if (value >= 75) return 'bg-yellow-500';
    return 'bg-green-500';
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Device Monitor</h1>
          <p className="text-text-secondary">Monitor system health and performance</p>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            <Plus className="w-4 h-4" />
            Add Device
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-600">Total</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{deviceStats.total}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span className="text-sm font-medium text-green-600">Online</span>
          </div>
          <div className="text-2xl font-bold text-green-900 mt-1">{deviceStats.online}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span className="text-sm font-medium text-yellow-600">Warning</span>
          </div>
          <div className="text-2xl font-bold text-yellow-900 mt-1">{deviceStats.warning}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span className="text-sm font-medium text-red-600">Offline</span>
          </div>
          <div className="text-2xl font-bold text-red-900 mt-1">{deviceStats.offline}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">Avg CPU</span>
          </div>
          <div className="text-2xl font-bold text-blue-900 mt-1">{deviceStats.avgCpu}%</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <MemoryStick className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">Avg Memory</span>
          </div>
          <div className="text-2xl font-bold text-purple-900 mt-1">{deviceStats.avgMemory}%</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-indigo-600" />
            <span className="text-sm font-medium text-indigo-600">Avg Disk</span>
          </div>
          <div className="text-2xl font-bold text-indigo-900 mt-1">{deviceStats.avgDisk}%</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-lg border border-border">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search devices..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Status Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedStatus(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedStatus ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Status
            </button>
            {['online', 'warning', 'offline'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedStatus === status ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Devices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDevices.map((device) => (
          <div key={device.id} className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
            {/* Device Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Server className="w-6 h-6 text-gray-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{device.name}</h3>
                  <p className="text-sm text-gray-500">{device.type}</p>
                </div>
              </div>
              <div className={`w-3 h-3 rounded-full ${statusIcons[device.status]}`}></div>
            </div>

            {/* Device Info */}
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">IP Address:</span>
                <span className="text-gray-900">{device.ipAddress}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Status:</span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[device.status]}`}>
                  {device.status}
                </span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">Last Seen:</span>
                <span className="text-gray-900">{new Date(device.lastSeen).toLocaleString()}</span>
              </div>
              {device.metrics.uptime && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Uptime:</span>
                  <span className="text-gray-900">{device.metrics.uptime}</span>
                </div>
              )}
            </div>

            {/* Metrics */}
            <div className="space-y-3 mb-4">
              {/* CPU */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <Cpu className="w-4 h-4" />
                    CPU
                  </span>
                  <span className={`text-sm font-medium ${getMetricColor(device.metrics.cpu, 'cpu')}`}>
                    {device.metrics.cpu}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${getMetricBgColor(device.metrics.cpu)}`}
                    style={{ width: `${device.metrics.cpu}%` }}
                  ></div>
                </div>
              </div>

              {/* Memory */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <MemoryStick className="w-4 h-4" />
                    Memory
                  </span>
                  <span className={`text-sm font-medium ${getMetricColor(device.metrics.memory, 'memory')}`}>
                    {device.metrics.memory}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${getMetricBgColor(device.metrics.memory)}`}
                    style={{ width: `${device.metrics.memory}%` }}
                  ></div>
                </div>
              </div>

              {/* Disk */}
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm text-gray-600 flex items-center gap-1">
                    <HardDrive className="w-4 h-4" />
                    Disk
                  </span>
                  <span className={`text-sm font-medium ${getMetricColor(device.metrics.disk, 'disk')}`}>
                    {device.metrics.disk}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full ${getMetricBgColor(device.metrics.disk)}`}
                    style={{ width: `${device.metrics.disk}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Services */}
            {device.services && device.services.length > 0 && (
              <div className="mb-4">
                <span className="text-sm text-gray-600 mb-2 block">Services:</span>
                <div className="flex flex-wrap gap-1">
                  {device.services.slice(0, 3).map((service, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                      {service.name}
                    </span>
                  ))}
                  {device.services.length > 3 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      +{device.services.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedDevice(device)}
                className="flex-1 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
              >
                View Details
              </button>
              <button className="px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm">
                <Activity className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Device Details Modal */}
      {selectedDevice && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedDevice.name}</h2>
                <p className="text-gray-600">{selectedDevice.type}</p>
              </div>
              <button
                onClick={() => setSelectedDevice(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Monitor className="w-6 h-6" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Device Information</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">IP Address:</span>
                    <span className="text-gray-900">{selectedDevice.ipAddress}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedDevice.status]}`}>
                      {selectedDevice.status}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Seen:</span>
                    <span className="text-gray-900">{new Date(selectedDevice.lastSeen).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Client ID:</span>
                    <span className="text-gray-900">{selectedDevice.clientId}</span>
                  </div>
                  {selectedDevice.metrics.uptime && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Uptime:</span>
                      <span className="text-gray-900">{selectedDevice.metrics.uptime}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Metrics */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 flex items-center gap-2">
                        <Cpu className="w-5 h-5" />
                        CPU Usage
                      </span>
                      <span className={`font-semibold ${getMetricColor(selectedDevice.metrics.cpu, 'cpu')}`}>
                        {selectedDevice.metrics.cpu}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${getMetricBgColor(selectedDevice.metrics.cpu)}`}
                        style={{ width: `${selectedDevice.metrics.cpu}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 flex items-center gap-2">
                        <MemoryStick className="w-5 h-5" />
                        Memory Usage
                      </span>
                      <span className={`font-semibold ${getMetricColor(selectedDevice.metrics.memory, 'memory')}`}>
                        {selectedDevice.metrics.memory}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${getMetricBgColor(selectedDevice.metrics.memory)}`}
                        style={{ width: `${selectedDevice.metrics.memory}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-gray-700 flex items-center gap-2">
                        <HardDrive className="w-5 h-5" />
                        Disk Usage
                      </span>
                      <span className={`font-semibold ${getMetricColor(selectedDevice.metrics.disk, 'disk')}`}>
                        {selectedDevice.metrics.disk}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${getMetricBgColor(selectedDevice.metrics.disk)}`}
                        style={{ width: `${selectedDevice.metrics.disk}%` }}
                      ></div>
                    </div>
                  </div>

                  {selectedDevice.metrics.network_in && selectedDevice.metrics.network_out && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600">Network In</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {selectedDevice.metrics.network_in} KB/s
                        </div>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm text-gray-600">Network Out</div>
                        <div className="text-lg font-semibold text-gray-900">
                          {selectedDevice.metrics.network_out} KB/s
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Services */}
            {selectedDevice.services && selectedDevice.services.length > 0 && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Running Services</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {selectedDevice.services.map((service, index) => (
                    <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <span className="text-sm font-medium text-blue-900">{service.name}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                Run Health Check
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Generate Report
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Remote Access
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
