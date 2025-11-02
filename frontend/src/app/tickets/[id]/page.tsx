'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  Ticket, 
  Clock, 
  User, 
  Building, 
  Tag,
  MessageSquare,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  AlertCircle,
  FileText,
  Calendar
} from 'lucide-react';
import { Ticket as TicketType } from '../../../lib/types';

// Mock data - in real app, this would come from API
const mockTicket: TicketType = {
  id: 'ticket-001',
  title: 'Email server not responding',
  description: 'Users are unable to send or receive emails. The exchange server appears to be down and not accepting connections. This is affecting approximately 50 users across the organization.',
  category: 'Email',
  priority: 'urgent',
  status: 'in-progress',
  clientId: 'client-001',
  assignedTo: 'john.doe@company.com',
  createdAt: '2024-11-02T18:30:00Z',
  updatedAt: '2024-11-02T19:15:00Z',
  suggestedSolutions: [
    'Restart Exchange services on the mail server',
    'Check network connectivity between client and server',
    'Verify DNS settings and mail server configuration',
    'Check disk space on the mail server',
    'Review Exchange logs for error messages'
  ],
  clientInfo: {
    name: 'Acme Corporation',
    contact: 'jane.smith@acme.com',
    phone: '+1 (555) 123-4567',
    location: 'New York Office'
  },
  timeTracking: {
    estimatedHours: 4,
    loggedHours: 2.5,
    billableHours: 2.5
  },
  attachments: [
    { id: 'att-1', name: 'error_logs.txt', size: '15 KB', type: 'text/plain' },
    { id: 'att-2', name: 'network_diagram.png', size: '245 KB', type: 'image/png' }
  ],
  comments: [
    {
      id: 'comment-1',
      author: 'john.doe@company.com',
      content: 'Started investigating the issue. Exchange services appear to be running but not responding to client connections.',
      timestamp: '2024-11-02T18:45:00Z',
      internal: false
    },
    {
      id: 'comment-2',
      author: 'jane.smith@company.com',
      content: 'Checked with users - they started experiencing issues around 6:00 PM EST.',
      timestamp: '2024-11-02T19:00:00Z',
      internal: false
    },
    {
      id: 'comment-3',
      author: 'john.doe@company.com',
      content: 'Internal note: Found high memory usage on mail server. May need to restart services.',
      timestamp: '2024-11-02T19:10:00Z',
      internal: true
    }
  ],
  relatedTickets: ['ticket-002', 'ticket-015'],
  tags: ['email', 'exchange', 'urgent', 'production']
};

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

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [ticket, setTicket] = useState<TicketType | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isAddingComment, setIsAddingComment] = useState(false);
  const [isInternal, setIsInternal] = useState(false);
  const [selectedTab, setSelectedTab] = useState('details');

  useEffect(() => {
    const fetchTicket = async () => {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      setTicket(mockTicket);
      setLoading(false);
    };

    fetchTicket();
  }, [params.id]);

  const handleStatusUpdate = async (newStatus: TicketType['status']) => {
    if (!ticket) return;
    
    const updatedTicket = {
      ...ticket,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    };
    
    setTicket(updatedTicket);
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !ticket) return;
    
    setIsAddingComment(true);
    
    const comment = {
      id: `comment-${Date.now()}`,
      author: 'current.user@company.com',
      content: newComment.trim(),
      timestamp: new Date().toISOString(),
      internal: isInternal
    };
    
    const updatedTicket = {
      ...ticket,
      comments: [...(ticket.comments || []), comment],
      updatedAt: new Date().toISOString()
    };
    
    setTicket(updatedTicket);
    setNewComment('');
    setIsInternal(false);
    setIsAddingComment(false);
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Ticket Not Found</h1>
          <p className="text-gray-600 mb-6">The ticket you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => router.push('/tickets')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Tickets
          </button>
        </div>
      </div>
    );
  }

  const StatusIcon = statusIcons[ticket.status];

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => router.push('/tickets')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-text-primary">{ticket.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium border ${priorityColors[ticket.priority]}`}>
              {ticket.priority.toUpperCase()}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[ticket.status]}`}>
              <StatusIcon className="w-3 h-3 inline mr-1" />
              {ticket.status === 'in-progress' ? 'IN PROGRESS' : ticket.status.toUpperCase()}
            </span>
          </div>
          <p className="text-text-secondary">Ticket #{ticket.id} • {ticket.category}</p>
        </div>
        <div className="flex gap-2">
          <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
            <Edit className="w-4 h-4" />
            Edit
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {['details', 'comments', 'time-tracking', 'attachments'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                selectedTab === tab
                  ? 'border-primary text-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {selectedTab === 'details' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Description */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
              <p className="text-gray-700 leading-relaxed">{ticket.description}</p>
            </div>

            {/* Suggested Solutions */}
            {ticket.suggestedSolutions && ticket.suggestedSolutions.length > 0 && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Suggested Solutions</h2>
                <div className="space-y-3">
                  {ticket.suggestedSolutions.map((solution, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-white rounded-full flex items-center justify-center text-sm font-medium">
                        {index + 1}
                      </span>
                      <p className="text-gray-700">{solution}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Client Information */}
            {ticket.clientInfo && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Client Information
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div>
                      <span className="text-gray-600">Company:</span>
                      <span className="ml-2 font-medium text-gray-900">{ticket.clientInfo.name}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Contact:</span>
                      <span className="ml-2 font-medium text-gray-900">{ticket.clientInfo.contact}</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <span className="text-gray-600">Phone:</span>
                      <span className="ml-2 font-medium text-gray-900">{ticket.clientInfo.phone}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Location:</span>
                      <span className="ml-2 font-medium text-gray-900">{ticket.clientInfo.location}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="space-y-3">
                {ticket.status === 'open' && (
                  <button
                    onClick={() => handleStatusUpdate('in-progress')}
                    className="w-full flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors"
                  >
                    <Clock className="w-4 h-4" />
                    Start Working
                  </button>
                )}
                
                {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
                  <button
                    onClick={() => handleStatusUpdate('resolved')}
                    className="w-full flex items-center gap-2 px-4 py-2 bg-green-100 text-green-800 rounded-lg hover:bg-green-200 transition-colors"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Mark as Resolved
                  </button>
                )}
                
                <button className="w-full flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-800 rounded-lg hover:bg-blue-200 transition-colors">
                  <User className="w-4 h-4" />
                  Reassign Ticket
                </button>
                
                <button className="w-full flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-800 rounded-lg hover:bg-purple-200 transition-colors">
                  <Calendar className="w-4 h-4" />
                  Schedule Follow-up
                </button>
              </div>
            </div>

            {/* Ticket Details */}
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ticket Details</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Created:</span>
                  <span className="text-gray-900">{new Date(ticket.createdAt).toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Updated:</span>
                  <span className="text-gray-900">{new Date(ticket.updatedAt).toLocaleString()}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Assigned To:</span>
                  <span className="text-gray-900">{ticket.assignedTo || 'Unassigned'}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-gray-600">Client ID:</span>
                  <span className="text-gray-900">{ticket.clientId}</span>
                </div>
              </div>
            </div>

            {/* Time Tracking */}
            {ticket.timeTracking && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Time Tracking</h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Estimated:</span>
                    <span className="text-gray-900">{ticket.timeTracking.estimatedHours}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Logged:</span>
                    <span className="text-gray-900">{ticket.timeTracking.loggedHours}h</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Billable:</span>
                    <span className="text-gray-900">{ticket.timeTracking.billableHours}h</span>
                  </div>
                  <div className="pt-2 border-t">
                    <div className="flex justify-between font-medium">
                      <span className="text-gray-900">Progress:</span>
                      <span className="text-gray-900">
                        {Math.round((ticket.timeTracking.loggedHours / ticket.timeTracking.estimatedHours) * 100)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-primary h-2 rounded-full" 
                        style={{ width: `${Math.min((ticket.timeTracking.loggedHours / ticket.timeTracking.estimatedHours) * 100, 100)}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tags */}
            {ticket.tags && ticket.tags.length > 0 && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {ticket.tags.map((tag, index) => (
                    <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Related Tickets */}
            {ticket.relatedTickets && ticket.relatedTickets.length > 0 && (
              <div className="bg-white rounded-lg border border-border p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Tickets</h3>
                <div className="space-y-2">
                  {ticket.relatedTickets.map((ticketId) => (
                    <button
                      key={ticketId}
                      onClick={() => router.push(`/tickets/${ticketId}`)}
                      className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Ticket className="w-4 h-4 text-primary" />
                        <span className="text-sm text-gray-900">#{ticketId}</span>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {selectedTab === 'comments' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Comments ({ticket.comments?.length || 0})
          </h2>
          
          <div className="space-y-6 mb-6">
            {ticket.comments?.map((comment) => (
              <div key={comment.id} className={`border-l-4 pl-4 py-3 ${
                comment.internal ? 'border-orange-400 bg-orange-50' : 'border-primary bg-blue-50'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">{comment.author}</span>
                    {comment.internal && (
                      <span className="px-2 py-1 bg-orange-200 text-orange-800 text-xs rounded-full">
                        Internal
                      </span>
                    )}
                  </div>
                  <span className="text-sm text-gray-500">
                    {new Date(comment.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="text-gray-700">{comment.content}</p>
              </div>
            ))}
          </div>

          {/* Add Comment */}
          <div className="border-t pt-6">
            <div className="mb-3">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isInternal}
                  onChange={(e) => setIsInternal(e.target.checked)}
                  className="rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-700">Internal comment (not visible to client)</span>
              </label>
            </div>
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
              rows={4}
            />
            <div className="flex justify-end mt-3">
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim() || isAddingComment}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isAddingComment ? 'Adding...' : 'Add Comment'}
              </button>
            </div>
          </div>
        </div>
      )}

      {selectedTab === 'time-tracking' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Time Tracking</h2>
          {ticket.timeTracking && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-900">{ticket.timeTracking.estimatedHours}h</div>
                <div className="text-sm text-blue-700">Estimated Hours</div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-900">{ticket.timeTracking.loggedHours}h</div>
                <div className="text-sm text-green-700">Logged Hours</div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-900">{ticket.timeTracking.billableHours}h</div>
                <div className="text-sm text-purple-700">Billable Hours</div>
              </div>
            </div>
          )}
        </div>
      )}

      {selectedTab === 'attachments' && (
        <div className="bg-white rounded-lg border border-border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Attachments</h2>
          {ticket.attachments && ticket.attachments.length > 0 ? (
            <div className="space-y-3">
              {ticket.attachments.map((attachment) => (
                <div key={attachment.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-gray-500" />
                    <div>
                      <div className="font-medium text-gray-900">{attachment.name}</div>
                      <div className="text-sm text-gray-500">{attachment.size} • {attachment.type}</div>
                    </div>
                  </div>
                  <button className="text-primary hover:text-primary/80">
                    Download
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500 text-center py-8">No attachments</p>
          )}
        </div>
      )}
    </div>
  );
}
