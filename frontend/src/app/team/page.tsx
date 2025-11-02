'use client';

import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter,
  Edit,
  Trash2,
  Shield,
  Crown,
  User,
  Mail,
  Phone,
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  MoreVertical,
  UserPlus,
  Settings,
  Eye,
  Key
} from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'admin' | 'manager' | 'technician' | 'viewer';
  department: string;
  status: 'active' | 'inactive' | 'pending';
  joinDate: string;
  lastActive: string;
  permissions: string[];
  avatar?: string;
}

interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  memberCount: number;
  color: string;
}

// Mock data for demonstration
const mockTeamMembers: TeamMember[] = [
  {
    id: 'tm-001',
    name: 'John Smith',
    email: 'john.smith@company.com',
    phone: '+1 (555) 123-4567',
    role: 'admin',
    department: 'IT Operations',
    status: 'active',
    joinDate: '2023-01-15T00:00:00Z',
    lastActive: '2024-11-02T10:30:00Z',
    permissions: ['all'],
  },
  {
    id: 'tm-002',
    name: 'Sarah Johnson',
    email: 'sarah.johnson@company.com',
    phone: '+1 (555) 234-5678',
    role: 'manager',
    department: 'Network Operations',
    status: 'active',
    joinDate: '2023-03-20T00:00:00Z',
    lastActive: '2024-11-02T09:15:00Z',
    permissions: ['alerts.manage', 'tickets.manage', 'devices.view', 'team.view'],
  },
  {
    id: 'tm-003',
    name: 'Mike Wilson',
    email: 'mike.wilson@company.com',
    phone: '+1 (555) 345-6789',
    role: 'technician',
    department: 'Field Services',
    status: 'active',
    joinDate: '2023-06-10T00:00:00Z',
    lastActive: '2024-11-01T16:45:00Z',
    permissions: ['tickets.manage', 'devices.view', 'scripts.execute'],
  },
  {
    id: 'tm-004',
    name: 'Emily Davis',
    email: 'emily.davis@company.com',
    phone: '+1 (555) 456-7890',
    role: 'technician',
    department: 'Security',
    status: 'active',
    joinDate: '2023-08-05T00:00:00Z',
    lastActive: '2024-11-02T08:20:00Z',
    permissions: ['alerts.view', 'tickets.create', 'devices.view'],
  },
  {
    id: 'tm-005',
    name: 'David Brown',
    email: 'david.brown@company.com',
    phone: '+1 (555) 567-8901',
    role: 'viewer',
    department: 'Management',
    status: 'active',
    joinDate: '2024-01-12T00:00:00Z',
    lastActive: '2024-11-01T14:30:00Z',
    permissions: ['alerts.view', 'tickets.view', 'devices.view', 'analytics.view'],
  },
  {
    id: 'tm-006',
    name: 'Lisa Anderson',
    email: 'lisa.anderson@company.com',
    phone: '+1 (555) 678-9012',
    role: 'technician',
    department: 'IT Operations',
    status: 'pending',
    joinDate: '2024-10-28T00:00:00Z',
    lastActive: '2024-10-28T12:00:00Z',
    permissions: [],
  },
];

const mockRoles: Role[] = [
  {
    id: 'role-admin',
    name: 'Administrator',
    description: 'Full system access and management capabilities',
    permissions: ['all'],
    memberCount: 1,
    color: 'bg-red-100 text-red-800',
  },
  {
    id: 'role-manager',
    name: 'Manager',
    description: 'Team and operational management with limited admin access',
    permissions: ['alerts.manage', 'tickets.manage', 'devices.view', 'team.view', 'analytics.view'],
    memberCount: 1,
    color: 'bg-blue-100 text-blue-800',
  },
  {
    id: 'role-technician',
    name: 'Technician',
    description: 'Field operations and ticket management',
    permissions: ['tickets.manage', 'devices.view', 'scripts.execute', 'alerts.view'],
    memberCount: 3,
    color: 'bg-green-100 text-green-800',
  },
  {
    id: 'role-viewer',
    name: 'Viewer',
    description: 'Read-only access to system information',
    permissions: ['alerts.view', 'tickets.view', 'devices.view', 'analytics.view'],
    memberCount: 1,
    color: 'bg-gray-100 text-gray-800',
  },
];

const roleIcons = {
  admin: Crown,
  manager: Shield,
  technician: User,
  viewer: Eye,
};

const statusColors = {
  active: 'bg-green-100 text-green-800',
  inactive: 'bg-gray-100 text-gray-800',
  pending: 'bg-yellow-100 text-yellow-800',
};

export default function TeamPage() {
  const [members, setMembers] = useState<TeamMember[]>(mockTeamMembers);
  const [roles, setRoles] = useState<Role[]>(mockRoles);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);
  const [showAddMember, setShowAddMember] = useState(false);
  const [activeTab, setActiveTab] = useState<'members' | 'roles' | 'permissions'>('members');

  const departments = [...new Set(members.map(member => member.department))];

  const filteredMembers = members.filter(member => {
    const matchesSearch = !searchTerm || 
      member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = !selectedRole || member.role === selectedRole;
    const matchesStatus = !selectedStatus || member.status === selectedStatus;
    
    return matchesSearch && matchesRole && matchesStatus;
  });

  const teamStats = {
    total: members.length,
    active: members.filter(m => m.status === 'active').length,
    pending: members.filter(m => m.status === 'pending').length,
    departments: departments.length,
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Team Management</h1>
          <p className="text-text-secondary">Manage team members, roles, and permissions</p>
        </div>
        <button 
          onClick={() => setShowAddMember(true)}
          className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors"
        >
          <UserPlus className="w-4 h-4" />
          Add Member
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center gap-3">
            <Users className="w-8 h-8 text-blue-600" />
            <div>
              <div className="text-2xl font-bold text-gray-900">{teamStats.total}</div>
              <div className="text-sm text-gray-600">Total Members</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center gap-3">
            <CheckCircle className="w-8 h-8 text-green-600" />
            <div>
              <div className="text-2xl font-bold text-gray-900">{teamStats.active}</div>
              <div className="text-sm text-gray-600">Active Members</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-yellow-600" />
            <div>
              <div className="text-2xl font-bold text-gray-900">{teamStats.pending}</div>
              <div className="text-sm text-gray-600">Pending Invites</div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg border border-border">
          <div className="flex items-center gap-3">
            <Settings className="w-8 h-8 text-purple-600" />
            <div>
              <div className="text-2xl font-bold text-gray-900">{teamStats.departments}</div>
              <div className="text-sm text-gray-600">Departments</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-lg border border-border">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'members', label: 'Team Members', icon: Users },
            { id: 'roles', label: 'Roles', icon: Shield },
            { id: 'permissions', label: 'Permissions', icon: Key },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-6 py-4 font-medium transition-colors ${
                  activeTab === tab.id
                    ? 'text-primary border-b-2 border-primary'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="p-6">
          {activeTab === 'members' && (
            <div className="space-y-6">
              {/* Filters */}
              <div className="flex flex-col lg:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search team members..."
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="flex gap-2">
                  <select
                    value={selectedRole || ''}
                    onChange={(e) => setSelectedRole(e.target.value || null)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">All Roles</option>
                    <option value="admin">Administrator</option>
                    <option value="manager">Manager</option>
                    <option value="technician">Technician</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  
                  <select
                    value={selectedStatus || ''}
                    onChange={(e) => setSelectedStatus(e.target.value || null)}
                    className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                  >
                    <option value="">All Status</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="pending">Pending</option>
                  </select>
                </div>
              </div>

              {/* Members List */}
              <div className="space-y-4">
                {filteredMembers.map((member) => {
                  const RoleIcon = roleIcons[member.role];
                  
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                          <User className="w-6 h-6 text-gray-600" />
                        </div>
                        
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{member.name}</h3>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[member.status]}`}>
                              {member.status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{member.email}</p>
                          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <RoleIcon className="w-3 h-3" />
                              {member.role}
                            </span>
                            <span>{member.department}</span>
                            <span>Joined {new Date(member.joinDate).toLocaleDateString()}</span>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedMember(member)}
                          className="px-3 py-2 text-sm bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                        >
                          View Details
                        </button>
                        <button className="p-2 text-gray-400 hover:text-gray-600 transition-colors">
                          <MoreVertical className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'roles' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {roles.map((role) => (
                  <div key={role.id} className="bg-white border border-gray-200 rounded-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-gray-900">{role.name}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${role.color}`}>
                        {role.memberCount} members
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-4">{role.description}</p>
                    <div className="space-y-2">
                      <div className="text-xs font-medium text-gray-700">Permissions:</div>
                      <div className="flex flex-wrap gap-1">
                        {role.permissions.slice(0, 3).map((permission, index) => (
                          <span key={index} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            {permission}
                          </span>
                        ))}
                        {role.permissions.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                            +{role.permissions.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'permissions' && (
            <div className="space-y-6">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-yellow-600" />
                  <span className="font-medium text-yellow-800">Permission Management</span>
                </div>
                <p className="text-sm text-yellow-700 mt-1">
                  Manage granular permissions for different roles and individual users.
                </p>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">System Permissions</h3>
                  {[
                    { name: 'alerts.manage', description: 'Create, update, and delete alerts' },
                    { name: 'alerts.view', description: 'View alerts and alert history' },
                    { name: 'tickets.manage', description: 'Create, update, and resolve tickets' },
                    { name: 'tickets.view', description: 'View tickets and ticket history' },
                    { name: 'devices.manage', description: 'Add, configure, and remove devices' },
                    { name: 'devices.view', description: 'View device status and metrics' },
                  ].map((permission, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">{permission.name}</div>
                        <div className="text-sm text-gray-600">{permission.description}</div>
                      </div>
                      <Key className="w-4 h-4 text-gray-400" />
                    </div>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <h3 className="font-semibold text-gray-900">Administrative Permissions</h3>
                  {[
                    { name: 'team.manage', description: 'Add, remove, and manage team members' },
                    { name: 'team.view', description: 'View team member information' },
                    { name: 'scripts.execute', description: 'Execute automation scripts' },
                    { name: 'scripts.manage', description: 'Create and modify scripts' },
                    { name: 'analytics.view', description: 'Access analytics and reports' },
                    { name: 'settings.manage', description: 'Modify system settings' },
                  ].map((permission, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                      <div>
                        <div className="font-medium text-gray-900">{permission.name}</div>
                        <div className="text-sm text-gray-600">{permission.description}</div>
                      </div>
                      <Key className="w-4 h-4 text-gray-400" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Member Detail Modal */}
      {selectedMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-900">Member Details</h2>
              <button
                onClick={() => setSelectedMember(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="w-8 h-8 text-gray-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{selectedMember.name}</h3>
                  <p className="text-gray-600">{selectedMember.email}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColors[selectedMember.status]}`}>
                      {selectedMember.status}
                    </span>
                    <span className="text-sm text-gray-500">{selectedMember.role}</span>
                  </div>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Contact Information</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-gray-400" />
                      <span>{selectedMember.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span>{selectedMember.phone}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Employment Details</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Department:</span>
                      <span>{selectedMember.department}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Join Date:</span>
                      <span>{new Date(selectedMember.joinDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Last Active:</span>
                      <span>{new Date(selectedMember.lastActive).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Permissions</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedMember.permissions.length > 0 ? (
                    selectedMember.permissions.map((permission, index) => (
                      <span key={index} className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                        {permission}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-500 text-sm">No permissions assigned</span>
                  )}
                </div>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6 pt-6 border-t border-gray-200">
              <button className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors">
                Edit Member
              </button>
              <button className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                Reset Password
              </button>
              <button className="px-4 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors">
                Deactivate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
