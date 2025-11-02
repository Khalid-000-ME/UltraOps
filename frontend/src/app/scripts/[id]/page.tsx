'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  FileCode, 
  Play, 
  Copy, 
  Download, 
  Edit, 
  Trash2,
  Terminal,
  Code,
  Clock,
  User,
  Tag,
  History,
  CheckCircle,
  XCircle,
  AlertTriangle
} from 'lucide-react';
import { Script } from '../../../lib/types';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';

// Mock data - in real app, this would come from API
const mockScript: Script = {
  id: 'script-001',
  name: 'Restart IIS Services',
  description: 'Restarts all IIS services and application pools on Windows servers. This script includes error handling and logging to ensure safe execution.',
  language: 'powershell',
  content: `# Restart IIS Services Script
# Author: IT Operations Team
# Version: 2.1
# Last Updated: 2024-11-02

param(
    [string]$LogPath = "C:\\Logs\\IIS_Restart.log",
    [switch]$Force = $false
)

function Write-Log {
    param([string]$Message, [string]$Level = "INFO")
    $timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
    $logEntry = "[$timestamp] [$Level] $Message"
    Write-Host $logEntry
    Add-Content -Path $LogPath -Value $logEntry
}

try {
    Write-Log "Starting IIS Services restart process..." "INFO"
    
    # Check if IIS is installed
    $iisFeature = Get-WindowsFeature -Name IIS-WebServerRole
    if ($iisFeature.InstallState -ne "Installed") {
        Write-Log "IIS is not installed on this server" "ERROR"
        exit 1
    }
    
    # Stop IIS
    Write-Log "Stopping IIS..." "INFO"
    iisreset /stop
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Failed to stop IIS" "ERROR"
        exit 1
    }
    
    Start-Sleep -Seconds 5
    
    # Start IIS
    Write-Log "Starting IIS..." "INFO"
    iisreset /start
    if ($LASTEXITCODE -ne 0) {
        Write-Log "Failed to start IIS" "ERROR"
        exit 1
    }
    
    # Restart Application Pools
    Write-Log "Restarting Application Pools..." "INFO"
    Import-Module WebAdministration -ErrorAction SilentlyContinue
    
    if (Get-Module -Name WebAdministration) {
        $appPools = Get-IISAppPool
        foreach ($pool in $appPools) {
            try {
                Write-Log "Restarting application pool: $($pool.Name)" "INFO"
                Restart-WebAppPool -Name $pool.Name
            }
            catch {
                Write-Log "Failed to restart application pool $($pool.Name): $($_.Exception.Message)" "WARNING"
            }
        }
    } else {
        Write-Log "WebAdministration module not available" "WARNING"
    }
    
    Write-Log "IIS Services restarted successfully!" "INFO"
    exit 0
}
catch {
    Write-Log "Error during IIS restart: $($_.Exception.Message)" "ERROR"
    exit 1
}`,
  createdAt: '2024-11-02T10:30:00Z',
  lastExecuted: '2024-11-02T18:45:00Z',
  tags: ['iis', 'windows', 'web-server', 'restart', 'production'],
  executionCount: 15,
  author: 'john.doe@company.com',
  version: '2.1',
  parameters: [
    { name: 'LogPath', type: 'string', required: false, default: 'C:\\Logs\\IIS_Restart.log', description: 'Path to log file' },
    { name: 'Force', type: 'switch', required: false, default: 'false', description: 'Force restart without confirmation' }
  ],
  executionHistory: [
    {
      id: 'exec-1',
      executedBy: 'john.doe@company.com',
      executedAt: '2024-11-02T18:45:00Z',
      status: 'success',
      duration: 45,
      output: 'IIS Services restarted successfully!',
      exitCode: 0
    },
    {
      id: 'exec-2',
      executedBy: 'jane.smith@company.com',
      executedAt: '2024-11-02T14:30:00Z',
      status: 'success',
      duration: 38,
      output: 'IIS Services restarted successfully!',
      exitCode: 0
    },
    {
      id: 'exec-3',
      executedBy: 'mike.wilson@company.com',
      executedAt: '2024-11-01T16:15:00Z',
      status: 'error',
      duration: 12,
      output: 'Failed to stop IIS - Access denied',
      exitCode: 1
    }
  ],
  relatedScripts: ['script-002', 'script-015'],
  category: 'System Administration',
  approvalRequired: true,
  approvedBy: 'admin@company.com',
  approvedAt: '2024-11-02T10:45:00Z'
};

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

const statusColors = {
  success: 'bg-green-100 text-green-800',
  error: 'bg-red-100 text-red-800',
  running: 'bg-yellow-100 text-yellow-800',
};

export default function ScriptDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [script, setScript] = useState<Script | null>(null);
  const [loading, setLoading] = useState(true);
  const [isExecuting, setIsExecuting] = useState(false);
  const [selectedTab, setSelectedTab] = useState('code');
  const [executionOutput, setExecutionOutput] = useState('');

  useEffect(() => {
    const fetchScript = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      setScript(mockScript);
      setLoading(false);
    };

    fetchScript();
  }, [params.id]);

  const handleExecute = async () => {
    if (!script) return;
    
    setIsExecuting(true);
    setExecutionOutput('Starting script execution...\n');
    
    // Simulate script execution
    const steps = [
      'Checking IIS installation...',
      'Stopping IIS services...',
      'Waiting 5 seconds...',
      'Starting IIS services...',
      'Restarting application pools...',
      'Script execution completed successfully!'
    ];
    
    for (let i = 0; i < steps.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setExecutionOutput(prev => prev + steps[i] + '\n');
    }
    
    // Update execution count and last executed
    const updatedScript = {
      ...script,
      lastExecuted: new Date().toISOString(),
      executionCount: (script.executionCount || 0) + 1
    };
    
    setScript(updatedScript);
    setIsExecuting(false);
  };

  const copyToClipboard = () => {
    if (script) {
      navigator.clipboard.writeText(script.content);
    }
  };

  const downloadScript = () => {
    if (script) {
      const element = document.createElement('a');
      const file = new Blob([script.content], { type: 'text/plain' });
      element.href = URL.createObjectURL(file);
      element.download = `${script.name.replace(/\s+/g, '_')}.${script.language === 'powershell' ? 'ps1' : script.language === 'bash' ? 'sh' : 'py'}`;
      document.body.appendChild(element);
      element.click();
      document.body.removeChild(element);
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!script) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Script Not Found</h1>
          <p className="text-gray-600 mb-6">The script you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => router.push('/scripts')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Scripts
          </button>
        </div>
      </div>
    );
  }

  const LanguageIcon = languageIcons[script.language];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/scripts')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-text-primary">{script.name}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${languageColors[script.language]}`}>
              <LanguageIcon className="w-3 h-3 inline mr-1" />
              {script.language}
            </span>
            {script.executionCount && (
              <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-sm font-medium">
                {script.executionCount} executions
              </span>
            )}
          </div>
          <p className="text-text-secondary">v{script.version} • {script.category}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={handleExecute}
            disabled={isExecuting}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {isExecuting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                Executing...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Execute
              </>
            )}
          </button>
          <button
            onClick={copyToClipboard}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Copy className="w-4 h-4" />
            Copy
          </button>
          <button
            onClick={downloadScript}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
            <Edit className="w-4 h-4" />
            Edit
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['code', 'parameters', 'history', 'execution'].map((tab) => (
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
      {selectedTab === 'code' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">{script.description}</p>
            </div>

            {/* Script Code */}
            <div className="bg-white rounded-lg border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold text-gray-900">Script Code</h2>
                <div className="flex gap-2">
                  <button
                    onClick={copyToClipboard}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                  >
                    <Copy className="w-3 h-3" />
                    Copy
                  </button>
                  <button
                    onClick={downloadScript}
                    className="flex items-center gap-1 px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </button>
                </div>
              </div>
              <div className="rounded-lg overflow-hidden">
                <SyntaxHighlighter
                  language={script.language}
                  style={tomorrow}
                  customStyle={{
                    margin: 0,
                    borderRadius: '0.5rem',
                    fontSize: '0.875rem'
                  }}
                >
                  {script.content}
                </SyntaxHighlighter>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Script Details */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Script Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Author:</span>
                  <span className="text-gray-900">{script.author}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Version:</span>
                  <span className="text-gray-900">v{script.version}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="text-gray-900">{new Date(script.createdAt).toLocaleDateString()}</span>
                </div>
                {script.lastExecuted && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Run:</span>
                    <span className="text-gray-900">{new Date(script.lastExecuted).toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Executions:</span>
                  <span className="text-gray-900">{script.executionCount || 0}</span>
                </div>
                {script.approvalRequired && (
                  <div className="pt-2 border-t">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="w-4 h-4" />
                      <span className="text-sm">Approved by {script.approvedBy}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Tags */}
            {script.tags && script.tags.length > 0 && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {script.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Related Scripts */}
            {script.relatedScripts && script.relatedScripts.length > 0 && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Scripts</h3>
                <div className="space-y-2">
                  {script.relatedScripts.map((scriptId) => (
                    <button
                      key={scriptId}
                      onClick={() => router.push(`/scripts/${scriptId}`)}
                      className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <FileCode className="w-4 h-4 text-primary" />
                        <span className="text-sm text-gray-900">{scriptId}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedTab === 'parameters' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Script Parameters</h2>
          {script.parameters && script.parameters.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Parameter</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Required</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Default</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {script.parameters.map((param, index) => (
                    <tr key={index}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {param.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {param.type}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {param.required ? (
                          <span className="text-red-600">Yes</span>
                        ) : (
                          <span className="text-gray-400">No</span>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {param.default || 'N/A'}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {param.description}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No parameters defined</p>
          )}
        </div>
      )}

      {selectedTab === 'history' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Execution History</h2>
          {script.executionHistory && script.executionHistory.length > 0 ? (
            <div className="space-y-4">
              {script.executionHistory.map((execution) => (
                <div key={execution.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${statusColors[execution.status]}`}>
                        {execution.status === 'success' ? (
                          <CheckCircle className="w-3 h-3 inline mr-1" />
                        ) : (
                          <XCircle className="w-3 h-3 inline mr-1" />
                        )}
                        {execution.status.toUpperCase()}
                      </span>
                      <span className="text-sm text-gray-600">by {execution.executedBy}</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      {new Date(execution.executedAt).toLocaleString()}
                    </div>
                  </div>
                  <div className="text-sm text-gray-700 mb-2">
                    Duration: {execution.duration}s • Exit Code: {execution.exitCode}
                  </div>
                  <div className="bg-gray-50 p-3 rounded text-sm font-mono">
                    {execution.output}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No execution history</p>
          )}
        </div>
      )}

      {selectedTab === 'execution' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Script Execution</h2>
          
          <div className="mb-6">
            <button
              onClick={handleExecute}
              disabled={isExecuting}
              className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isExecuting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Executing Script...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  Execute Script
                </>
              )}
            </button>
          </div>

          {(executionOutput || isExecuting) && (
            <div>
              <h3 className="text-md font-semibold text-gray-900 mb-3">Output</h3>
              <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm min-h-[200px] overflow-auto">
                <pre className="whitespace-pre-wrap">{executionOutput}</pre>
                {isExecuting && (
                  <span className="animate-pulse">█</span>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
