'use client';

import { useState, useEffect } from 'react';
import { 
  Ticket, 
  Search, 
  Plus, 
  Eye, 
  Clock,
  User,
  Building,
  Tag,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  XCircle
} from 'lucide-react';
import { Ticket as TicketType } from '../../lib/types';

// Mock data for demonstration
const mockTickets: TicketType[] = [
  {
    id: 'ticket-001',
    title: 'Email server not responding',
    description: 'Users are unable to send or receive emails. The exchange server appears to be down.',
    category: 'Email',
    priority: 'urgent',
    status: 'open',
    clientId: 'client-001',
    assignedTo: 'john.doe@company.com',
    createdAt: '2024-11-02T18:30:00Z',
    updatedAt: '2024-11-02T19:15:00Z',
    suggestedSolutions: [
      'Restart Exchange services',
      'Check network connectivity',
      'Verify DNS settings'
    ]
  },
  {
    id: 'ticket-002',
    title: 'Printer connectivity issues',
    description: 'Multiple users cannot connect to the network printer in the main office.',
    category: 'Hardware',
    priority: 'normal',
    status: 'in-progress',
    clientId: 'client-002',
    assignedTo: 'jane.smith@company.com',
    createdAt: '2024-11-02T16:45:00Z',
    updatedAt: '2024-11-02T17:30:00Z',
    suggestedSolutions: [
      'Check printer network settings',
      'Update printer drivers',
      'Restart print spooler service'
    ]
  },
  {
    id: 'ticket-003',
    title: 'VPN access problems',
    description: 'Remote employees cannot connect to the company VPN.',
    category: 'Network',
    priority: 'high',
    status: 'resolved',
    clientId: 'client-001',
    assignedTo: 'mike.wilson@company.com',
    createdAt: '2024-11-02T14:20:00Z',
    updatedAt: '2024-11-02T16:00:00Z',
    suggestedSolutions: [
      'Check VPN server status',
      'Verify user credentials',
      'Update VPN client software'
    ]
  },
  {
    id: 'ticket-004',
    title: 'Slow internet connection',
    description: 'Office internet speed is significantly slower than usual.',
    category: 'Network',
    priority: 'normal',
    status: 'open',
    clientId: 'client-003',
    createdAt: '2024-11-02T13:10:00Z',
    updatedAt: '2024-11-02T13:10:00Z',
    suggestedSolutions: [
      'Run speed test',
      'Check router configuration',
      'Contact ISP'
    ]
  }
];

const priorityColors = {
  urgent: 'bg-red-100 text-red-800 border-red-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  normal: 'bg-blue-100 text-blue-800 border-blue-200',
  low: 'bg-green-100 text-green-800 border-green-200',
};

const statusColors = {
  open: 'bg-red-100 text-red-800',
  'in-progress': 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
  closed: 'bg-gray-100 text-gray-800',
};

const statusIcons = {
  open: XCircle,
  'in-progress': Clock,
  resolved: CheckCircle,
  closed: CheckCircle,
};

export default function TicketsPage() {
  const [tickets, setTickets] = useState<TicketType[]>(mockTickets);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);

  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = !searchTerm || 
      ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ticket.category.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPriority = !selectedPriority || ticket.priority === selectedPriority;
    const matchesStatus = !selectedStatus || ticket.status === selectedStatus;
    
    return matchesSearch && matchesPriority && matchesStatus;
  });

  const ticketStats = {
    total: tickets.length,
    urgent: tickets.filter(t => t.priority === 'urgent').length,
    high: tickets.filter(t => t.priority === 'high').length,
    normal: tickets.filter(t => t.priority === 'normal').length,
    low: tickets.filter(t => t.priority === 'low').length,
    open: tickets.filter(t => t.status === 'open').length,
    inProgress: tickets.filter(t => t.status === 'in-progress').length,
    resolved: tickets.filter(t => t.status === 'resolved').length,
  };

  const updateTicketStatus = (ticketId: string, newStatus: TicketType['status']) => {
    setTickets(prev => prev.map(ticket => 
      ticket.id === ticketId 
        ? { ...ticket, status: newStatus, updatedAt: new Date().toISOString() }
        : ticket
    ));
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Ticket Management</h1>
          <p className="text-text-secondary">Manage support tickets and requests</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
          <Plus className="w-4 h-4" />
          Create Ticket
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-600">Total</span>
          </div>
          <div className="text-2xl font-bold text-gray-900 mt-1">{ticketStats.total}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-red-600">Urgent</span>
          </div>
          <div className="text-2xl font-bold text-red-900 mt-1">{ticketStats.urgent}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-orange-600" />
            <span className="text-sm font-medium text-orange-600">High</span>
          </div>
          <div className="text-2xl font-bold text-orange-900 mt-1">{ticketStats.high}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-600">Normal</span>
          </div>
          <div className="text-2xl font-bold text-blue-900 mt-1">{ticketStats.normal}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-600">Low</span>
          </div>
          <div className="text-2xl font-bold text-green-900 mt-1">{ticketStats.low}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <XCircle className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-red-600">Open</span>
          </div>
          <div className="text-2xl font-bold text-red-900 mt-1">{ticketStats.open}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-yellow-600" />
            <span className="text-sm font-medium text-yellow-600">In Progress</span>
          </div>
          <div className="text-2xl font-bold text-yellow-900 mt-1">{ticketStats.inProgress}</div>
        </div>
        
        <div className="bg-white p-4 rounded-lg border border-border">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-green-600" />
            <span className="text-sm font-medium text-green-600">Resolved</span>
          </div>
          <div className="text-2xl font-bold text-green-900 mt-1">{ticketStats.resolved}</div>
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
              placeholder="Search tickets..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Priority Filter */}
          <div className="flex gap-2">
            <button
              onClick={() => setSelectedPriority(null)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                !selectedPriority ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Priorities
            </button>
            {['urgent', 'high', 'normal', 'low'].map((priority) => (
              <button
                key={priority}
                onClick={() => setSelectedPriority(priority)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedPriority === priority ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {priority.charAt(0).toUpperCase() + priority.slice(1)}
              </button>
            ))}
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
            {['open', 'in-progress', 'resolved'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatus(status)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  selectedStatus === status ? 'bg-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {status === 'in-progress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tickets Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredTickets.map((ticket) => {
          const StatusIcon = statusIcons[ticket.status];
          
          return (
            <div key={ticket.id} className="bg-white rounded-lg border border-border p-6 hover:shadow-lg transition-shadow">
              {/* Ticket Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[ticket.priority]}`}>
                      {ticket.priority}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[ticket.status]}`}>
                      <StatusIcon className="w-3 h-3 inline mr-1" />
                      {ticket.status === 'in-progress' ? 'In Progress' : ticket.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{ticket.title}</h3>
                  <p className="text-sm text-gray-600 line-clamp-2">{ticket.description}</p>
                </div>
              </div>

              {/* Ticket Info */}
              <div className="space-y-2 mb-4">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Tag className="w-4 h-4" />
                  <span>{ticket.category}</span>
                </div>
                
                {ticket.assignedTo && (
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <User className="w-4 h-4" />
                    <span>{ticket.assignedTo}</span>
                  </div>
                )}
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Building className="w-4 h-4" />
                  <span>Client {ticket.clientId}</span>
                </div>
                
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Created {new Date(ticket.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Suggested Solutions */}
              {ticket.suggestedSolutions && ticket.suggestedSolutions.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Suggested Solutions:</h4>
                  <ul className="text-xs text-gray-600 space-y-1">
                    {ticket.suggestedSolutions.slice(0, 2).map((solution, index) => (
                      <li key={index} className="flex items-start gap-1">
                        <span className="text-primary">•</span>
                        <span>{solution}</span>
                      </li>
                    ))}
                    {ticket.suggestedSolutions.length > 2 && (
                      <li className="text-gray-500">+{ticket.suggestedSolutions.length - 2} more...</li>
                    )}
                  </ul>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedTicket(ticket)}
                  className="flex-1 px-3 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-sm"
                >
                  View Details
                </button>
                
                {ticket.status === 'open' && (
                  <button
                    onClick={() => updateTicketStatus(ticket.id, 'in-progress')}
                    className="px-3 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors text-sm"
                  >
                    Start
                  </button>
                )}
                
                {ticket.status === 'in-progress' && (
                  <button
                    onClick={() => updateTicketStatus(ticket.id, 'resolved')}
                    className="px-3 py-2 bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors text-sm"
                  >
                    Resolve
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Ticket Details Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900">{selectedTicket.title}</h2>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${priorityColors[selectedTicket.priority]}`}>
                    {selectedTicket.priority}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedTicket.status]}`}>
                    {selectedTicket.status === 'in-progress' ? 'In Progress' : selectedTicket.status}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTicket(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-700">{selectedTicket.description}</p>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Details</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="text-gray-900">{selectedTicket.category}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Client ID:</span>
                      <span className="text-gray-900">{selectedTicket.clientId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Assigned To:</span>
                      <span className="text-gray-900">{selectedTicket.assignedTo || 'Unassigned'}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Timeline</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Created:</span>
                      <span className="text-gray-900">{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Updated:</span>
                      <span className="text-gray-900">{new Date(selectedTicket.updatedAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {selectedTicket.suggestedSolutions && selectedTicket.suggestedSolutions.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Suggested Solutions</h3>
                  <ul className="space-y-2">
                    {selectedTicket.suggestedSolutions.map((solution, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="text-primary font-bold">{index + 1}.</span>
                        <span className="text-gray-700">{solution}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            
            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              {selectedTicket.status === 'open' && (
                <button
                  onClick={() => {
                    updateTicketStatus(selectedTicket.id, 'in-progress');
                    setSelectedTicket(null);
                  }}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors"
                >
                  Start Working
                </button>
              )}
              
              {selectedTicket.status === 'in-progress' && (
                <button
                  onClick={() => {
                    updateTicketStatus(selectedTicket.id, 'resolved');
                    setSelectedTicket(null);
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Mark Resolved
                </button>
              )}
              
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Add Comment
              </button>
              
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Edit Ticket
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
