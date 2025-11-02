'use client';

import { useState, useRef, useEffect } from 'react';
import { Bot, X, Send, Loader2, Minimize2, Maximize2 } from 'lucide-react';
import { Message, OrchestrationRequest } from '../lib/types';
import apiClient from '../lib/api';

interface CoPilotProps {
  isOpen: boolean;
  onToggle: () => void;
  pageContext?: {
    page: string;
    data?: any;
    actions?: string[];
  };
}

export default function CoPilot({ isOpen, onToggle, pageContext }: CoPilotProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Initialize with context-aware welcome message
      const welcomeMessage: Message = {
        role: 'assistant',
        content: `Hi! I'm your AI Co-Pilot for ${pageContext?.page || 'this page'}. I can help you:

${getContextualHelp()}

What would you like me to help you with?`,
        timestamp: new Date().toISOString(),
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, pageContext]);

  const getContextualHelp = () => {
    switch (pageContext?.page) {
      case 'alerts':
        return `• Analyze alert patterns and trends
• Suggest alert correlation rules
• Generate incident response scripts
• Create alert filtering strategies`;
      case 'devices':
        return `• Diagnose device performance issues
• Generate monitoring scripts
• Suggest maintenance schedules
• Create device health reports`;
      case 'tickets':
        return `• Categorize and prioritize tickets
• Suggest resolution steps
• Generate response templates
• Analyze ticket trends`;
      case 'scripts':
        return `• Generate PowerShell, Bash, or Python scripts
• Optimize existing automation
• Create deployment workflows
• Debug script issues`;
      default:
        return `• Answer questions about MSP operations
• Generate automation scripts
• Analyze data and provide insights
• Suggest best practices`;
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: inputValue,
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Include page context in the request
      const contextualMessage = pageContext 
        ? `[Context: User is on ${pageContext.page} page] ${inputValue}`
        : inputValue;

      const request: OrchestrationRequest = {
        message: contextualMessage,
        session_id: `copilot_${Date.now()}`,
        context: pageContext?.data || {}
      };

      const response = await apiClient.orchestrate(request);
      
      const assistantMessage: Message = {
        role: 'assistant',
        content: response.response,
        timestamp: new Date().toISOString(),
        actions: response.actions || []
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Co-pilot error:', error);
      const errorMessage: Message = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error. Please try again or rephrase your question.',
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-40 group"
        title="Open AI Co-Pilot"
      >
        <Bot className="w-7 h-7 text-white group-hover:scale-110 transition-transform" />
        <div className="absolute -top-2 -right-2 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
      </button>
    );
  }

  return (
    <div className={`
      fixed right-6 bottom-6 bg-white rounded-lg shadow-2xl border border-gray-200 z-40 transition-all duration-300
      ${isMinimized ? 'w-80 h-16' : 'w-96 h-[600px]'}
    `}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50 rounded-t-lg">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">AI Co-Pilot</h3>
            <p className="text-xs text-gray-500">
              {pageContext?.page ? `${pageContext.page} assistant` : 'Your AI assistant'}
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title={isMinimized ? 'Maximize' : 'Minimize'}
          >
            {isMinimized ? (
              <Maximize2 className="w-4 h-4 text-gray-600" />
            ) : (
              <Minimize2 className="w-4 h-4 text-gray-600" />
            )}
          </button>
          <button
            onClick={onToggle}
            className="p-1 rounded hover:bg-gray-200 transition-colors"
            title="Close Co-Pilot"
          >
            <X className="w-4 h-4 text-gray-600" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 h-[480px]">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {message.role === 'assistant' && (
                  <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                )}
                
                <div
                  className={`max-w-[280px] p-3 rounded-lg text-sm ${
                    message.role === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <div className="whitespace-pre-wrap">{message.content}</div>
                  
                  {message.actions && message.actions.length > 0 && (
                    <div className="mt-2 space-y-1">
                      {message.actions.map((action, actionIndex) => (
                        <button
                          key={actionIndex}
                          className="w-full text-left p-2 bg-white/10 rounded text-xs hover:bg-white/20 transition-colors"
                        >
                          {action.description}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                
                {message.role === 'user' && (
                  <div className="w-8 h-8 bg-gray-300 rounded-lg flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-medium text-gray-600">U</span>
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <Bot className="w-4 h-4 text-white" />
                </div>
                <div className="bg-gray-100 p-3 rounded-lg">
                  <Loader2 className="w-4 h-4 animate-spin text-gray-600" />
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div className="p-4 border-t border-gray-200">
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-sm"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !inputValue.trim()}
                className="px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
}
