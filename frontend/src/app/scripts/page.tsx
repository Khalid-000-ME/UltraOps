'use client';

import { useState, useEffect } from 'react';
import { 
  FileCode, 
  Search, 
  Plus, 
  Play, 
  Edit,
  Copy,
  Download,
  Trash2,
  Terminal,
  Code,
  Settings
} from 'lucide-react';
import { Script } from '../../lib/types';

// Mock data for demonstration
const mockScripts: Script[] = [
  {
    id: 'script-001',
    name: 'Restart IIS Services',
    description: 'Restarts all IIS services and application pools on Windows servers',
    language: 'powershell',
    content: `# Restart IIS Services Script
Write-Host "Restarting IIS Services..." -ForegroundColor Green

# Stop IIS
iisreset /stop
Start-Sleep -Seconds 5

# Start IIS
iisreset /start

# Restart Application Pools
Import-Module WebAdministration
Get-IISAppPool | Restart-WebAppPool

Write-Host "IIS Services restarted successfully!" -ForegroundColor Green`,
    createdAt: '2024-11-02T10:30:00Z',
    lastExecuted: '2024-11-02T18:45:00Z',
    tags: ['iis', 'windows', 'web-server', 'restart'],
    executionCount: 15
  },
  {
    id: 'script-002',
    name: 'Disk Cleanup',
    description: 'Cleans temporary files and logs to free up disk space',
    language: 'bash',
    content: `#!/bin/bash
# Disk Cleanup Script

echo "Starting disk cleanup..."

# Clean temporary files
sudo rm -rf /tmp/*
sudo rm -rf /var/tmp/*

# Clean log files older than 30 days
sudo find /var/log -name "*.log" -type f -mtime +30 -delete

# Clean package cache
sudo apt-get clean
sudo apt-get autoclean

echo "Disk cleanup completed!"
df -h`,
    createdAt: '2024-11-01T14:20:00Z',
    lastExecuted: '2024-11-02T08:30:00Z',
    tags: ['cleanup', 'linux', 'maintenance', 'disk-space'],
    executionCount: 8
  },
  {
    id: 'script-003',
    name: 'Network Diagnostics',
    description: 'Comprehensive network connectivity and performance testing',
    language: 'python',
    content: `#!/usr/bin/env python3
import subprocess
import socket
import time

def ping_test(host):
    """Test ping connectivity"""
    try:
        result = subprocess.run(['ping', '-c', '4', host], 
                              capture_output=True, text=True)
        return result.returncode == 0
    except:
        return False

def port_test(host, port):
    """Test port connectivity"""
    try:
        sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        sock.settimeout(5)
        result = sock.connect_ex((host, port))
        sock.close()
        return result == 0
    except:
        return False

# Test targets
targets = [
    ('google.com', 80),
    ('8.8.8.8', 53),
    ('cloudflare.com', 443)
]

print("Network Diagnostics Report")
print("=" * 30)

for host, port in targets:
    ping_ok = ping_test(host)
    port_ok = port_test(host, port)
    
    print(f"{host}:{port}")
    print(f"  Ping: {'✓' if ping_ok else '✗'}")
    print(f"  Port: {'✓' if port_ok else '✗'}")
    print()`,
    createdAt: '2024-10-30T16:15:00Z',
    tags: ['network', 'diagnostics', 'python', 'connectivity'],
    executionCount: 3
  },
  {
    id: 'script-004',
    name: 'User Account Audit',
    description: 'Audits user accounts and permissions across domain controllers',
    language: 'powershell',
    content: `# User Account Audit Script
Import-Module ActiveDirectory

Write-Host "Starting User Account Audit..." -ForegroundColor Blue

# Get all users
$users = Get-ADUser -Filter * -Properties LastLogonDate, PasswordLastSet, Enabled

# Create audit report
$report = @()
foreach ($user in $users) {
    $daysSinceLastLogon = if ($user.LastLogonDate) { 
        (Get-Date) - $user.LastLogonDate 
    } else { 
        $null 
    }
    
    $report += [PSCustomObject]@{
        Username = $user.SamAccountName
        DisplayName = $user.DisplayName
        Enabled = $user.Enabled
        LastLogon = $user.LastLogonDate
        DaysSinceLastLogon = if ($daysSinceLastLogon) { $daysSinceLastLogon.Days } else { "Never" }
        PasswordLastSet = $user.PasswordLastSet
    }
}

# Export to CSV
$report | Export-Csv -Path "UserAudit_$(Get-Date -Format 'yyyyMMdd').csv" -NoTypeInformation

Write-Host "Audit completed! Report saved to UserAudit_$(Get-Date -Format 'yyyyMMdd').csv" -ForegroundColor Green`,
    createdAt: '2024-10-28T11:45:00Z',
    lastExecuted: '2024-11-01T09:15:00Z',
    tags: ['active-directory', 'audit', 'security', 'users'],
    executionCount: 5
  }
];

const languageColors = {
  powershell: 'bg-blue-100 text-blue-800',
  bash: 'bg-green-100 text-green-800',
  python: 'bg-yellow-100 text-yellow-800',
};

const languageIcons = {
  powershell: Terminal,
  bash: Terminal,
  python: Code,
};

export default function ScriptsPage() {
  const [scripts, setScripts] = useState<Script[]>(mockScripts);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [selectedScript, setSelectedScript] = useState<Script | null>(null);
  const [isExecuting, setIsExecuting] = useState<string | null>(null);

  const filteredScripts = scripts.filter(script => {
    const matchesSearch = !searchTerm || 
      script.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      script.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      script.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesLanguage = !selectedLanguage || script.language === selectedLanguage;
    
    return matchesSearch && matchesLanguage;
  });

  const scriptStats = {
    total: scripts.length,
    powershell: scripts.filter(s => s.language === 'powershell').length,
    bash: scripts.filter(s => s.language === 'bash').length,
    python: scripts.filter(s => s.language === 'python').length,
    totalExecutions: scripts.reduce((sum, s) => sum + (s.executionCount || 0), 0),
  };

  const executeScript = async (scriptId: string) => {
    setIsExecuting(scriptId);
    // Simulate script execution
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Update execution count and last executed
    setScripts(prev => prev.map(script => 
      script.id === scriptId 
        ? { 
            ...script, 
            lastExecuted: new Date().toISOString(),
            executionCount: (script.executionCount || 0) + 1
          }
        : script
    ));
    
    setIsExecuting(null);
  };

  const copyScript = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Script Executor</h1>
          <p className="text-text-secondary">Manage and execute automation scripts</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" />
          New Script
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <FileCode className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-600">Total Scripts</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{scriptStats.total}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">PowerShell</span>
          </div>
          <div className="text-2xl font-bold text-blue-900 mt-1">{scriptStats.powershell}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Terminal className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-600">Bash</span>
          </div>
          <div className="text-2xl font-bold text-green-900 mt-1">{scriptStats.bash}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Code className="w-5 h-5 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-600">Python</span>
          </div>
          <div className="text-2xl font-bold text-yellow-900 mt-1">{scriptStats.python}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Play className="w-5 h-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">Executions</span>
          </div>
          <div className="text-2xl font-bold text-purple-900 mt-1">{scriptStats.totalExecutions}</div>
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
              placeholder="Search scripts..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Language Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedLanguage(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedLanguage ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Languages
            </button>
            {['powershell', 'bash', 'python'].map((language) => (
              <button
                key={language}
                onClick={() => setSelectedLanguage(language)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedLanguage === language ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {language.charAt(0).toUpperCase() + language.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Scripts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredScripts.map((script) => {
          const LanguageIcon = languageIcons[script.language];
          
          return (
            <div key={script.id} className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
              {/* Script Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${languageColors[script.language]}`}>
                      <LanguageIcon className="w-3 h-3 inline mr-1" />
                      {script.language}
                    </span>
                    {script.executionCount && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                        {script.executionCount} runs
                      </span>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{script.name}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{script.description}</p>
                </div>
              </div>

              {/* Tags */}
              <div className="mb-4">
                <div className="flex flex-wrap gap-1">
                  {script.tags.slice(0, 4).map((tag, index) => (
                    <span key={index} className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full">
                      {tag}
                    </span>
                  ))}
                  {script.tags.length > 4 && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full">
                      +{script.tags.length - 4}
                    </span>
                  )}
                </div>
              </div>

              {/* Script Info */}
              <div className="space-y-1 mb-4 text-xs text-gray-500">
                <div>Created: {new Date(script.createdAt).toLocaleDateString()}</div>
                {script.lastExecuted && (
                  <div>Last run: {new Date(script.lastExecuted).toLocaleString()}</div>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => executeScript(script.id)}
                  disabled={isExecuting === script.id}
                  className="flex items-center gap-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isExecuting === script.id ? (
                    <>
                      <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white"></div>
                      Running...
                    </>
                  ) : (
                    <>
                      <Play className="w-3 h-3" />
                      Execute
                    </>
                  )}
                </button>
                
                <button
                  onClick={() => setSelectedScript(script)}
                  className="flex items-center gap-1 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                >
                  <FileCode className="w-3 h-3" />
                  View
                </button>
                
                <button
                  onClick={() => copyScript(script.content)}
                  className="px-2 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  <Copy className="w-3 h-3" />
                </button>
                
                <button className="px-2 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                  <Edit className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Script Details Modal */}
      {selectedScript && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedScript.name}</h2>
                <p className="text-gray-600 mt-1">{selectedScript.description}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${languageColors[selectedScript.language]}`}>
                    {selectedScript.language}
                  </span>
                  {selectedScript.executionCount && (
                    <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                      {selectedScript.executionCount} executions
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedScript(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <FileCode className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Tags */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedScript.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-50 text-blue-700 text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Script Content */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">Script Content</h3>
                  <div className="flex gap-2">
                    <button
                      onClick={() => copyScript(selectedScript.content)}
                      className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                    >
                      <Copy className="w-3 h-3" />
                      Copy
                    </button>
                    <button className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200">
                      <Download className="w-3 h-3" />
                      Download
                    </button>
                  </div>
                </div>
                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-sm text-gray-100 whitespace-pre-wrap">
                    {selectedScript.content}
                  </pre>
                </div>
              </div>
              
              {/* Execution Info */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Execution History</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Executions:</span>
                      <span className="text-gray-900">{selectedScript.executionCount || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Executed:</span>
                      <span className="text-gray-900">
                        {selectedScript.lastExecuted 
                          ? new Date(selectedScript.lastExecuted).toLocaleString()
                          : 'Never'
                        }
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="text-gray-900">{new Date(selectedScript.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Actions</h3>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        executeScript(selectedScript.id);
                        setSelectedScript(null);
                      }}
                      disabled={isExecuting === selectedScript.id}
                      className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                    >
                      <Play className="w-4 h-4" />
                      Execute Script
                    </button>
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                      <Edit className="w-4 h-4" />
                      Edit Script
                    </button>
                    <button className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                      <Trash2 className="w-4 h-4" />
                      Delete Script
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
