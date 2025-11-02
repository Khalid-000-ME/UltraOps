'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { 
  ArrowLeft, 
  AlertTriangle, 
  Clock, 
  User, 
  Server, 
  CheckCircle, 
  XCircle,
  Edit,
  Trash2,
  MessageSquare,
  History
} from 'lucide-react';
import { Alert } from '../../../lib/types';

// Mock data - in real app, this would come from API
const mockAlert: Alert = {
  id: 'alert-001',
  severity: 'critical',
  title: 'Database Connection Failed',
  description: 'Primary database server is not responding to connection attempts. Multiple users are reporting inability to access customer data and the application is showing timeout errors.',
  source: 'DB-PROD-01',
  timestamp: '2024-11-02T20:30:00Z',
  status: 'open',
  assignedTo: 'john.doe@company.com',
  correlatedAlerts: ['alert-002', 'alert-005'],
  metrics: { 
    cpu: 95, 
    memory: 87, 
    response_time: 5000,
    connections: 0,
    disk_io: 1200
  },
  tags: ['database', 'critical', 'production'],
  escalationLevel: 2,
  acknowledgedAt: null,
  resolvedAt: null,
  comments: [
    {
      id: 'comment-1',
      author: 'john.doe@company.com',
      content: 'Investigating database connectivity issues. Checking network and service status.',
      timestamp: '2024-11-02T20:35:00Z'
    },
    {
      id: 'comment-2',
      author: 'jane.smith@company.com',
      content: 'Database service appears to be running but not accepting connections. May need restart.',
      timestamp: '2024-11-02T20:40:00Z'
    }
  ]
};

const severityColors = {
  critical: 'bg-red-100 text-red-800 border-red-200',
  high: 'bg-orange-100 text-orange-800 border-orange-200',
  medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
  low: 'bg-green-100 text-green-800 border-green-200',
};

const statusColors = {
  open: 'bg-red-100 text-red-800',
  acknowledged: 'bg-yellow-100 text-yellow-800',
  resolved: 'bg-green-100 text-green-800',
};

export default function AlertDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [alert, setAlert] = useState<Alert | null>(null);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [isAddingComment, setIsAddingComment] = useState(false);

  useEffect(() => {
    // In real app, fetch alert by ID from API
    const fetchAlert = async () => {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      setAlert(mockAlert);
      setLoading(false);
    };

    fetchAlert();
  }, [params.id]);

  const handleStatusUpdate = async (newStatus: Alert['status']) => {
    if (!alert) return;
    
    const updatedAlert = {
      ...alert,
      status: newStatus,
      acknowledgedAt: newStatus === 'acknowledged' ? new Date().toISOString() : alert.acknowledgedAt,
      resolvedAt: newStatus === 'resolved' ? new Date().toISOString() : alert.resolvedAt,
    };
    
    setAlert(updatedAlert);
  };

  const handleAddComment = async () => {
    if (!newComment.trim() || !alert) return;
    
    setIsAddingComment(true);
    
    const comment = {
      id: `comment-${Date.now()}`,
      author: 'current.user@company.com',
      content: newComment.trim(),
      timestamp: new Date().toISOString()
    };
    
    const updatedAlert = {
      ...alert,
      comments: [...(alert.comments || []), comment]
    };
    
    setAlert(updatedAlert);
    setNewComment('');
    setIsAddingComment(false);
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Alert Not Found</h1>
          <p className="text-gray-600 mb-6">The alert you're looking for doesn't exist or has been removed.</p>
          <button
            onClick={() => router.push('/alerts')}
            className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
          >
            Back to Alerts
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
          onClick={() => router.push('/alerts')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-2xl font-bold text-text-primary">{alert.title}</h1>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${severityColors[alert.severity]}`}>
              {alert.severity.toUpperCase()}
            </span>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${statusColors[alert.status]}`}>
              {alert.status.toUpperCase()}
            </span>
          </div>
          <p className="text-text-secondary">Alert ID: {alert.id}</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Description */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Description</h2>
            <p className="text-gray-700 leading-relaxed">{alert.description}</p>
          </div>

          {/* Metrics */}
          {alert.metrics && (
            <div className="bg-white rounded-lg border border-border p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">System Metrics</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Object.entries(alert.metrics).map(([key, value]) => (
                  <div key={key} className="p-4 bg-gray-50 rounded-lg">
                    <div className="text-sm text-gray-600 capitalize">{key.replace('_', ' ')}</div>
                    <div className="text-xl font-bold text-gray-900">
                      {typeof value === 'number' ? (
                        key.includes('time') ? `${value}ms` :
                        key.includes('cpu') || key.includes('memory') ? `${value}%` :
                        value
                      ) : value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Comments ({alert.comments?.length || 0})
            </h2>
            
            <div className="space-y-4 mb-6">
              {alert.comments?.map((comment) => (
                <div key={comment.id} className="border-l-4 border-primary pl-4 py-2">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-gray-900">{comment.author}</span>
                    <span className="text-sm text-gray-500">
                      {new Date(comment.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-gray-700">{comment.content}</p>
                </div>
              ))}
            </div>

            {/* Add Comment */}
            <div className="border-t pt-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Add a comment..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
                rows={3}
              />
              <div className="flex justify-end mt-2">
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
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              {alert.status === 'open' && (
                <button
                  onClick={() => handleStatusUpdate('acknowledged')}
                  className="w-full flex items-center gap-2 px-4 py-2 bg-yellow-100 text-yellow-800 rounded-lg hover:bg-yellow-200 transition-colors"
                >
                  <CheckCircle className="w-4 h-4" />
                  Acknowledge Alert
                </button>
              )}
              
              {alert.status !== 'resolved' && (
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
                Reassign Alert
              </button>
              
              <button className="w-full flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-800 rounded-lg hover:bg-purple-200 transition-colors">
                <History className="w-4 h-4" />
                View History
              </button>
            </div>
          </div>

          {/* Alert Details */}
          <div className="bg-white rounded-lg border border-border p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Alert Details</h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Source:</span>
                <span className="text-gray-900 font-medium">{alert.source}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Created:</span>
                <span className="text-gray-900">{new Date(alert.timestamp).toLocaleString()}</span>
              </div>
              
              <div className="flex justify-between">
                <span className="text-gray-600">Assigned To:</span>
                <span className="text-gray-900">{alert.assignedTo || 'Unassigned'}</span>
              </div>
              
              {alert.acknowledgedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Acknowledged:</span>
                  <span className="text-gray-900">{new Date(alert.acknowledgedAt).toLocaleString()}</span>
                </div>
              )}
              
              {alert.resolvedAt && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Resolved:</span>
                  <span className="text-gray-900">{new Date(alert.resolvedAt).toLocaleString()}</span>
                </div>
              )}
              
              {alert.escalationLevel && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Escalation Level:</span>
                  <span className="text-gray-900">{alert.escalationLevel}</span>
                </div>
              )}
            </div>
          </div>

          {/* Tags */}
          {alert.tags && alert.tags.length > 0 && (
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {alert.tags.map((tag, index) => (
                  <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Correlated Alerts */}
          {alert.correlatedAlerts && alert.correlatedAlerts.length > 0 && (
            <div className="bg-white rounded-lg border border-border p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Related Alerts</h3>
              <div className="space-y-2">
                {alert.correlatedAlerts.map((alertId) => (
                  <button
                    key={alertId}
                    onClick={() => router.push(`/alerts/${alertId}`)}
                    className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-orange-500" />
                      <span className="text-sm text-gray-900">{alertId}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
