'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Menu, 
  X, 
  MessageSquare, 
  AlertTriangle, 
  Server, 
  Ticket, 
  FileCode, 
  Database, 
  Settings, 
  Users, 
  BarChart3,
  Home,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface SidebarProps {
  isCollapsed: boolean;
  onToggle: () => void;
}

const navigationItems = [
  {
    name: 'Dashboard',
    href: '/dashboard',
    icon: Home,
    description: 'Overview and analytics'
  },
  {
    name: 'Chat Co-Pilot',
    href: '/chat',
    icon: MessageSquare,
    description: 'AI-powered assistance'
  },
  {
    name: 'Alert Management',
    href: '/alerts',
    icon: AlertTriangle,
    description: 'Monitor and manage alerts'
  },
  {
    name: 'Device Monitor',
    href: '/devices',
    icon: Server,
    description: 'System health and performance'
  },
  {
    name: 'Ticket Manager',
    href: '/tickets',
    icon: Ticket,
    description: 'Support ticket management'
  },
  {
    name: 'Script Executor',
    href: '/scripts',
    icon: FileCode,
    description: 'Automation and scripting'
  },
  {
    name: 'Knowledge Base',
    href: '/knowledge',
    icon: Database,
    description: 'Documentation and guides'
  },
  {
    name: 'Analytics',
    href: '/analytics',
    icon: BarChart3,
    description: 'Reports and insights'
  },
  {
    name: 'Team Management',
    href: '/team',
    icon: Users,
    description: 'User and role management'
  },
  {
    name: 'Settings',
    href: '/settings',
    icon: Settings,
    description: 'System configuration'
  }
];

export default function Sidebar({ isCollapsed, onToggle }: SidebarProps) {
  const pathname = usePathname();

  return (
    <>
      {/* Mobile overlay */}
      {!isCollapsed && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onToggle}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed top-0 left-0 h-full bg-gray-900 text-white z-50 transition-all duration-300 ease-in-out
        ${isCollapsed ? 'w-16' : 'w-64'}
        ${isCollapsed ? '-translate-x-0' : 'translate-x-0'}
        lg:translate-x-0
      `}>
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <img 
                src="/ultra_ops_logo.png" 
                alt="UltraOps" 
                className="w-8 h-8 rounded-lg"
              />
              <span className="font-semibold text-lg">UltraOps</span>
            </div>
          ) : (
            <div className="flex items-center justify-center w-full">
              <img 
                src="/ultra_ops_logo.png" 
                alt="UltraOps" 
                className="w-8 h-8 rounded-lg"
              />
            </div>
          )}
          
          <button
            onClick={onToggle}
            className={`p-1 rounded-lg hover:bg-gray-800 transition-colors ${isCollapsed ? 'absolute top-4 right-2' : ''}`}
          >
            {isCollapsed ? (
              <ChevronRight className="w-5 h-5" />
            ) : (
              <ChevronLeft className="w-5 h-5" />
            )}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {navigationItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== '/dashboard' && pathname.startsWith(item.href));
            
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`
                  flex items-center gap-3 px-3 py-2 rounded-lg transition-colors group
                  ${isActive 
                    ? 'bg-primary text-white' 
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
                  }
                `}
                title={isCollapsed ? item.name : undefined}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {!isCollapsed && (
                  <div className="flex-1 min-w-0">
                    <div className="font-medium truncate">{item.name}</div>
                    <div className="text-xs text-gray-400 truncate">
                      {item.description}
                    </div>
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        {!isCollapsed && (
          <div className="p-4 border-t border-gray-800">
            <div className="text-xs text-gray-400">
              UltraOps v1.0
            </div>
            <div className="text-xs text-gray-500">
              Powered by Agentic AI
            </div>
          </div>
        )}
      </div>
    </>
  );
}
