'use client';

import { useState, useEffect, useRef } from 'react';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { Message, OrchestrationRequest, ComponentAction } from '../../lib/types';
import { StorageManager, StorageKeys } from '../../lib/storage';
import apiClient from '../../lib/api';
import ReactMarkdown from 'react-markdown';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/esm/styles/prism';
import * as LucideIcons from 'lucide-react';
import { useRouter } from 'next/navigation';

// Dynamic component renderer for generated components
function DynamicComponentRenderer({ componentCode, data }: { componentCode: string; data: any }) {
  const router = useRouter();
  
  // For security reasons, we'll render a mock version based on the component type
  // In a production environment, you'd want to use a proper code sandbox
  
  if (!data) {
    return (
      <div className="p-4 text-center text-gray-500">
        No data available for preview
      </div>
    );
  }

  // Determine component type from the generated code
  const isAlertDashboard = componentCode.includes('Alert Dashboard') || componentCode.includes('AlertDashboard');
  const isTicketManager = componentCode.includes('Ticket') || componentCode.includes('TicketManager');
  const isDeviceMonitor = componentCode.includes('Device') || componentCode.includes('DeviceMonitor');
  
  if (isAlertDashboard && data.alerts) {
    return <AlertDashboardPreview data={data} router={router} />;
  } else if (isTicketManager && data.tickets) {
    return <TicketManagerPreview data={data} router={router} />;
  } else if (isDeviceMonitor && data.devices) {
    return <DeviceMonitorPreview data={data} router={router} />;
  } else {
    return <GenericDataPreview data={data} />;
  }
}

// Alert Dashboard Preview Component
function AlertDashboardPreview({ data, router }: { data: any; router: any }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
  
  const alerts = data.alerts || [];
  const filteredAlerts = alerts.filter((alert: any) => {
    const matchesSearch = !searchTerm || 
      alert.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSeverity = !selectedSeverity || alert.severity === selectedSeverity;
    return matchesSearch && matchesSeverity;
  });

  const severityColors: Record<string, string> = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-green-100 text-green-800 border-green-200',
  };

  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Alert Dashboard</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={() => router.push('/alerts')}
            className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
          >
            View All Alerts
          </button>
          <LucideIcons.Bell className="w-5 h-5 text-gray-500" />
        </div>
      </div>

      {data.summary && (
        <div className="p-3 bg-gray-50 rounded-lg border">
          <p className="text-sm text-gray-700">{data.summary}</p>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <LucideIcons.Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search alerts..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['All', 'critical', 'high', 'medium', 'low'].map((severity) => (
            <button
              key={severity}
              onClick={() => setSelectedSeverity(severity === 'All' ? null : severity)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                (severity === 'All' && !selectedSeverity) || selectedSeverity === severity
                  ? 'bg-primary text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {severity === 'All' ? 'All' : severity.charAt(0).toUpperCase() + severity.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Severity</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Source</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredAlerts.slice(0, 5).map((alert: any, index: number) => (
              <tr key={alert.id || index}>
                <td className="px-4 py-3">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full border ${severityColors[alert.severity] || 'bg-gray-100 text-gray-800'}`}>
                    {alert.severity}
                  </span>
                </td>
                <td className="px-4 py-3 text-sm text-gray-900">{alert.title}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{alert.source}</td>
                <td className="px-4 py-3 text-sm text-gray-500">{alert.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// Ticket Manager Preview Component
function TicketManagerPreview({ data, router }: { data: any; router: any }) {
  const tickets = data.tickets || [];
  
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Ticket Manager</h2>
        <button
          onClick={() => router.push('/tickets')}
          className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
        >
          View All Tickets
        </button>
      </div>
      <div className="grid gap-3">
        {tickets.slice(0, 3).map((ticket: any, index: number) => (
          <div key={ticket.id || index} className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">{ticket.title}</h3>
              <span className={`px-2 py-1 text-xs rounded-full ${
                ticket.priority === 'urgent' ? 'bg-red-100 text-red-800' :
                ticket.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                'bg-blue-100 text-blue-800'
              }`}>
                {ticket.priority}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{ticket.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// Device Monitor Preview Component  
function DeviceMonitorPreview({ data, router }: { data: any; router: any }) {
  const devices = data.devices || [];
  
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-gray-800">Device Monitor</h2>
        <button
          onClick={() => router.push('/devices')}
          className="px-3 py-1 bg-primary text-white rounded text-sm hover:bg-primary/90 transition-colors"
        >
          View All Devices
        </button>
      </div>
      <div className="grid gap-3">
        {devices.slice(0, 3).map((device: any, index: number) => (
          <div key={device.id || index} className="p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-gray-900">{device.name}</h3>
              <span className={`w-3 h-3 rounded-full ${
                device.status === 'online' ? 'bg-green-500' : 'bg-red-500'
              }`}></span>
            </div>
            <p className="text-sm text-gray-600">{device.type} - {device.ipAddress}</p>
            {device.metrics && (
              <div className="flex gap-4 mt-2 text-xs text-gray-500">
                <span>CPU: {device.metrics.cpu}%</span>
                <span>Memory: {device.metrics.memory}%</span>
                <span>Disk: {device.metrics.disk}%</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// Generic Data Preview Component
function GenericDataPreview({ data }: { data: any }) {
  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">Data Preview</h2>
      <pre className="bg-gray-50 p-3 rounded-lg text-sm overflow-auto max-h-48">
        {JSON.stringify(data, null, 2)}
      </pre>
    </div>
  );
}

// Markdown renderer component with syntax highlighting
function MarkdownRenderer({ content, isUser }: { content: string; isUser: boolean }) {
  return (
    <div className={`prose prose-sm max-w-none ${isUser ? 'prose-invert' : ''}`}>
      <ReactMarkdown
        components={{
        // Code blocks with syntax highlighting
        code({ node, inline, className, children, ...props }: any) {
          const match = /language-(\w+)/.exec(className || '');
          return !inline && match ? (
            <SyntaxHighlighter
              style={tomorrow}
              language={match[1]}
              PreTag="div"
              className="rounded-md my-2"
              {...props}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          ) : (
            <code 
              className={`px-1 py-0.5 rounded text-sm font-mono ${
                isUser 
                  ? 'bg-white/20 text-white' 
                  : 'bg-gray-200 text-gray-800'
              }`} 
              {...props}
            >
              {children}
            </code>
          );
        },
        // Headings
        h1: ({ children }: any) => (
          <h1 className={`text-xl font-bold mb-2 mt-1 ${isUser ? 'text-white' : 'text-text-primary'}`}>
            {children}
          </h1>
        ),
        h2: ({ children }: any) => (
          <h2 className={`text-lg font-semibold mb-2 mt-1 ${isUser ? 'text-white' : 'text-text-primary'}`}>
            {children}
          </h2>
        ),
        h3: ({ children }: any) => (
          <h3 className={`text-base font-medium mb-1 mt-1 ${isUser ? 'text-white' : 'text-text-primary'}`}>
            {children}
          </h3>
        ),
        // Lists
        ul: ({ children }: any) => (
          <ul className="list-disc list-inside mb-2 space-y-1 ml-2">
            {children}
          </ul>
        ),
        ol: ({ children }: any) => (
          <ol className="list-decimal list-inside mb-2 space-y-1 ml-2">
            {children}
          </ol>
        ),
        li: ({ children }: any) => (
          <li className={`${isUser ? 'text-white' : 'text-text-primary'}`}>
            {children}
          </li>
        ),
        // Links
        a: ({ href, children }: any) => (
          <a 
            href={href} 
            target="_blank" 
            rel="noopener noreferrer"
            className={`underline hover:no-underline transition-colors ${
              isUser ? 'text-white hover:text-gray-200' : 'text-primary hover:text-primary/80'
            }`}
          >
            {children}
          </a>
        ),
        // Paragraphs
        p: ({ children }: any) => (
          <p className={`mb-2 last:mb-0 leading-relaxed ${isUser ? 'text-white' : 'text-text-primary'}`}>
            {children}
          </p>
        ),
        // Blockquotes
        blockquote: ({ children }: any) => (
          <blockquote className={`border-l-4 pl-4 my-2 italic ${
            isUser 
              ? 'border-white/30 text-white/90' 
              : 'border-gray-300 text-gray-600'
          }`}>
            {children}
          </blockquote>
        ),
        // Tables
        table: ({ children }: any) => (
          <div className="overflow-x-auto my-3">
            <table className={`min-w-full border-collapse border rounded-md ${
              isUser ? 'border-white/30' : 'border-gray-300'
            }`}>
              {children}
            </table>
          </div>
        ),
        th: ({ children }: any) => (
          <th className={`border px-3 py-2 font-semibold text-left text-sm ${
            isUser 
              ? 'border-white/30 bg-white/10 text-white' 
              : 'border-gray-300 bg-gray-50 text-text-primary'
          }`}>
            {children}
          </th>
        ),
        td: ({ children }: any) => (
          <td className={`border px-3 py-2 text-sm ${
            isUser ? 'border-white/30 text-white' : 'border-gray-300 text-text-primary'
          }`}>
            {children}
          </td>
        ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize session and load conversation history
  useEffect(() => {
    initializeSession();
    loadConversationHistory();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const initializeSession = async () => {
    try {
      const session = await apiClient.createSession();
      setSessionId(session.session_id);
    } catch (error) {
      console.error('Failed to create session:', error);
      // Fallback to local session ID
      setSessionId(`local-${Date.now()}`);
    }
  };

  const loadConversationHistory = () => {
    const savedMessages = StorageManager.get<Message[]>(StorageKeys.CONVERSATIONS);
    if (savedMessages) {
      setMessages(savedMessages);
    } else {
      // Add welcome message
      const welcomeMessage: Message = {
        role: 'assistant',
        content: `# Welcome to UltraOps! 🚀

I'm your **intelligent IT operations assistant**. I can help you with:

## Core Capabilities

- **Alert Management** - Analyze and prioritize IT alerts
- **Ticket Support** - Categorize tickets and suggest solutions  
- **Device Monitoring** - Check system health and performance
- **Script Generation** - Create PowerShell, Bash, or Python scripts
- **Knowledge Search** - Find documentation and best practices

## Example Commands

Try asking me something like:

\`\`\`
"Show me all critical alerts"
"Create a script to restart IIS"
"What's the health of server PROD-DB-01?"
"How do I troubleshoot email issues?"
\`\`\`

> **Tip**: I can format responses with **markdown**, including \`code blocks\`, tables, and more!

What can I help you with today?`,
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMessage]);
    }
  };

  const saveConversationHistory = (newMessages: Message[]) => {
    StorageManager.set(StorageKeys.CONVERSATIONS, newMessages);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const request: OrchestrationRequest = {
        message: userMessage.content,
        session_id: sessionId,
        context: {},
      };

      const response = await apiClient.orchestrate(request);

      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: response.timestamp,
        actions: response.actions,
      };

      const finalMessages = [...newMessages, assistantMessage];
      setMessages(finalMessages);
      saveConversationHistory(finalMessages);

    } catch (error) {
      console.error('Failed to send message:', error);
      
      // Fallback response for when backend is not available
      const errorMessage: Message = {
        role: 'assistant',
        content: `I'm having trouble connecting to the backend services right now. This could be because:

• The backend server isn't running
• There's a network connectivity issue
• AWS Bedrock credentials aren't configured

To get started:
1. Make sure the backend server is running on port 8000
2. Check your AWS credentials in the backend .env file
3. Verify the NEXT_PUBLIC_API_URL in your frontend .env.local

In the meantime, I can show you some sample data and demonstrate the interface. Try asking about alerts, tickets, or devices!`,
        timestamp: new Date().toISOString(),
      };

      const finalMessages = [...newMessages, errorMessage];
      setMessages(finalMessages);
      saveConversationHistory(finalMessages);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const renderMessage = (message: Message, index: number) => {
    const isUser = message.role === 'user';
    
    return (
      <div key={index} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
        {!isUser && (
          <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
        )}
        
        <div className={`max-w-[80%] ${isUser ? 'order-1' : ''}`}>
          <div
            className={`px-4 py-3 rounded-lg ${
              isUser
                ? 'bg-primary text-white ml-auto'
                : 'bg-gray-100 text-text-primary'
            }`}
          >
            <MarkdownRenderer content={message.content} isUser={isUser} />
            
            {/* Render component actions if present */}
            {message.actions && message.actions.length > 0 && (
              <div className="mt-3 space-y-2">
                {message.actions.map((action, actionIndex) => (
                  <ComponentActionRenderer key={actionIndex} action={action} />
                ))}
              </div>
            )}
          </div>
          
          <div className={`text-xs text-text-secondary mt-1 ${isUser ? 'text-right' : ''}`}>
            {new Date(message.timestamp).toLocaleTimeString()}
          </div>
        </div>

        {isUser && (
          <div className="flex-shrink-0 w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center order-2">
            <User className="w-5 h-5 text-gray-600" />
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
            <Bot className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-text-primary">
              AI Operations Co-Pilot
            </h1>
            <p className="text-sm text-text-secondary">
              Your intelligent IT operations assistant
            </p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
        {messages.map((message, index) => renderMessage(message, index))}
        
        {isLoading && (
          <div className="flex gap-3 justify-start">
            <div className="flex-shrink-0 w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="bg-gray-100 px-4 py-3 rounded-lg">
              <div className="flex items-center gap-2 text-text-secondary">
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Thinking...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white border-t border-border px-6 py-4">
        <div className="flex gap-3">
          <div className="flex-1">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message... (Press Enter to send, Shift+Enter for new line)"
              className="w-full px-4 py-3 border border-border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
              rows={1}
              style={{ minHeight: '48px', maxHeight: '120px' }}
            />
          </div>
          <button
            onClick={handleSendMessage}
            disabled={!input.trim() || isLoading}
            className="px-4 py-3 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}

// Component to render action buttons/components
function ComponentActionRenderer({ action }: { action: ComponentAction }) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedComponent, setGeneratedComponent] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showCode, setShowCode] = useState(false);
  const [renderMode, setRenderMode] = useState<'preview' | 'code'>('preview');

  const handleActionClick = async () => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const response = await fetch('/api/component', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: action.description,
          context: {
            componentType: action.componentType,
            data: action.data || {}
          }
        }),
      });

      if (!response.ok) {
        throw new Error('Component generation failed');
      }

      const result = await response.json();
      setGeneratedComponent(result.component);
      setRenderMode('preview');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate component');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (generatedComponent) {
      navigator.clipboard.writeText(generatedComponent);
    }
  };

  return (
    <div className="bg-white/10 rounded-lg p-3 border border-white/20">
      <div className="flex items-center justify-between mb-2">
        <div>
          <div className="font-medium text-sm">{action.componentType}</div>
          <div className="text-xs opacity-75">{action.description}</div>
        </div>
        <button
          onClick={handleActionClick}
          disabled={isGenerating}
          className="px-3 py-1 bg-white/20 rounded text-xs hover:bg-white/30 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              Generating...
            </>
          ) : (
            'Generate'
          )}
        </button>
      </div>

      {error && (
        <div className="mt-2 p-2 bg-red-500/20 border border-red-500/30 rounded text-xs text-red-200">
          {error}
        </div>
      )}

      {generatedComponent && (
        <div className="mt-3 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setRenderMode('preview')}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  renderMode === 'preview' 
                    ? 'bg-white/20 text-white' 
                    : 'bg-white/10 text-white/70 hover:bg-white/15'
                }`}
              >
                Preview
              </button>
              <button
                onClick={() => setRenderMode('code')}
                className={`px-2 py-1 rounded text-xs transition-colors ${
                  renderMode === 'code' 
                    ? 'bg-white/20 text-white' 
                    : 'bg-white/10 text-white/70 hover:bg-white/15'
                }`}
              >
                Code
              </button>
            </div>
            <button
              onClick={copyToClipboard}
              className="px-2 py-1 bg-white/10 rounded text-xs hover:bg-white/20 transition-colors"
            >
              Copy Code
            </button>
          </div>

          {renderMode === 'preview' ? (
            <div className="bg-white rounded-lg p-1 max-h-96 overflow-y-auto">
              <DynamicComponentRenderer 
                componentCode={generatedComponent} 
                data={action.data}
              />
            </div>
          ) : (
            <div className="bg-black/20 rounded p-3 text-xs font-mono overflow-x-auto max-h-48 overflow-y-auto">
              <pre className="whitespace-pre-wrap text-gray-300">
                {generatedComponent}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
