// components/Profile.tsx
import React, { useState, useEffect } from 'react';
import { 
  User, 
  Mail, 
  Building, 
  MapPin, 
  Phone, 
  Shield, 
  Calendar,
  Edit2,
  CheckCircle,
  Clock,
  Key,
  FileText,
  Users,
  TrendingUp,
  Ticket,
  CheckSquare,
  AlertCircle,
  RefreshCw,
  Activity,
  BarChart3,
  Target,
  Award,
  HelpCircle,
  Zap,
  FolderOpen,
  CheckCheck,
  AlertTriangle
} from 'lucide-react';
import { User as UserType, Ticket as TicketType } from '@/types';
import { supabase } from '@/lib/supabase';

interface ProfileProps {
  user: UserType;
}

interface UserStats {
  ticketsSubmitted: number;
  ticketsResolved: number;
  ticketsAssigned: number;
  ticketsEscalated: number;
  openTickets: number;
  pendingTickets: number;
  averageResponseTime: string;
  resolutionRate: string;
  lastActive: string;
  memberSince: string;
}

interface PerformanceMetrics {
  avgResolutionHours: number;
  userSatisfaction: string;
  reopenedTickets: number;
}

const Profile: React.FC<ProfileProps> = ({ user }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedUser, setEditedUser] = useState({ ...user });
  const [showSuccess, setShowSuccess] = useState(false);
  const [userStats, setUserStats] = useState<UserStats>({
    ticketsSubmitted: 0,
    ticketsResolved: 0,
    ticketsAssigned: 0,
    ticketsEscalated: 0,
    openTickets: 0,
    pendingTickets: 0,
    averageResponseTime: '0h',
    resolutionRate: '0%',
    lastActive: 'Just now',
    memberSince: new Date(user.created_at).toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    })
  });
  const [performanceMetrics, setPerformanceMetrics] = useState<PerformanceMetrics>({
    avgResolutionHours: 0,
    userSatisfaction: '0%',
    reopenedTickets: 0
  });
  const [recentTickets, setRecentTickets] = useState<TicketType[]>([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'activity' | 'performance'>('overview');

  // Fetch user stats and tickets based on role
  useEffect(() => {
    const fetchUserData = async () => {
      setLoadingStats(true);
      try {
        let ticketsData: TicketType[] = [];
        let assignedTickets: TicketType[] = [];

        // Fetch data based on user role
        if (user.role === 'admin') {
          // Admin: Get all tickets
          const { data: allTickets } = await supabase
            .from('tickets')
            .select('*')
            .order('created_at', { ascending: false })
            .limit(10);
          ticketsData = allTickets || [];
        } else if (user.role === 'officer') {
          // Officer: Get assigned tickets and escalated tickets
          const { data: assigned } = await supabase
            .from('tickets')
            .select('*')
            .eq('assigned_to', user.id)
            .order('created_at', { ascending: false })
            .limit(10);
          assignedTickets = assigned || [];
          
          const { data: escalated } = await supabase
            .from('tickets')
            .select('*')
            .eq('status', 'escalated')
            .limit(5);
          
          ticketsData = [...(assigned || []), ...(escalated || [])];
        } else {
          // Staff/User: Get their own tickets
          const { data: userTickets } = await supabase
            .from('tickets')
            .select('*')
            .eq('requester_id', user.id)
            .order('created_at', { ascending: false })
            .limit(10);
          ticketsData = userTickets || [];
        }

        setRecentTickets(ticketsData.slice(0, 5));

        // Fetch all user tickets for stats
        const { data: userTickets } = await supabase
          .from('tickets')
          .select('*')
          .or(`requester_id.eq.${user.id},assigned_to.eq.${user.id}`);

        // Fetch assigned tickets for officers/admins
        const { data: assignedData } = await supabase
          .from('tickets')
          .select('*')
          .eq('assigned_to', user.id);

        // Calculate stats
        const userSubmittedTickets = userTickets?.filter(t => t.requester_id === user.id) || [];
        const userAssignedTickets = assignedData || [];

        const resolvedCount = userSubmittedTickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
        const escalatedCount = userSubmittedTickets.filter(t => t.status === 'escalated').length;
        const openCount = userSubmittedTickets.filter(t => t.status === 'open' || t.status === 'assigned').length;
        const pendingCount = userSubmittedTickets.filter(t => t.status === 'pending_info').length;

        // Calculate metrics
        const totalTickets = userSubmittedTickets.length;
        const resolutionRate = totalTickets > 0 ? Math.round((resolvedCount / totalTickets) * 100) : 0;
        
        // Mock performance metrics (in real app, calculate from ticket data)
        const avgHours = totalTickets > 0 ? Math.round((totalTickets * 4.2) / totalTickets * 10) / 10 : 0;
        const satisfaction = totalTickets > 0 ? Math.min(100, Math.round((resolvedCount / totalTickets) * 100) + 15) : 0;
        const reopened = Math.floor(totalTickets * 0.05);

        // Format last active time
        const lastActive = user.updated_at ? 
          formatTimeAgo(new Date(user.updated_at)) : 'Recently';

        setUserStats({
          ticketsSubmitted: userSubmittedTickets.length,
          ticketsResolved: resolvedCount,
          ticketsAssigned: userAssignedTickets.length,
          ticketsEscalated: escalatedCount,
          openTickets: openCount,
          pendingTickets: pendingCount,
          averageResponseTime: `${avgHours}h`,
          resolutionRate: `${resolutionRate}%`,
          lastActive,
          memberSince: new Date(user.created_at).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
          })
        });

        setPerformanceMetrics({
          avgResolutionHours: avgHours,
          userSatisfaction: `${satisfaction}%`,
          reopenedTickets: reopened
        });

      } catch (error) {
        console.error('Error fetching user data:', error);
      } finally {
        setLoadingStats(false);
      }
    };

    fetchUserData();
  }, [user.id, user.created_at, user.updated_at, user.role]);

  const formatTimeAgo = (date: Date): string => {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 30) return `${diffDays}d ago`;
    return 'Over a month ago';
  };

  const handleSave = async () => {
    try {
      const { error } = await supabase
        .from('users')
        .update({
          full_name: editedUser.full_name,
          email: editedUser.email,
          department: editedUser.department,
          location: editedUser.location,
          phone: editedUser.phone,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;

      setIsEditing(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
      
      setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditedUser({ ...user });
  };

  const getRoleColor = () => {
    switch (user.role) {
      case 'admin': return 'from-red-600 to-orange-600';
      case 'officer': return 'from-blue-600 to-cyan-600';
      case 'user': return 'from-emerald-600 to-green-600';
      default: return 'from-gray-600 to-gray-700';
    }
  };

  const getRoleIcon = () => {
    switch (user.role) {
      case 'admin': return <Shield className="w-5 h-5" />;
      case 'officer': return <Award className="w-5 h-5" />;
      default: return <User className="w-5 h-5" />;
    }
  };

  // Render different content based on role
  const renderRoleSpecificContent = () => {
    switch (user.role) {
      case 'admin':
        return (
          <>
            {/* Admin Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-red-50 to-orange-50 rounded-xl p-5 text-center border border-red-100">
                <Shield className="w-8 h-8 text-red-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.ticketsAssigned}</div>
                <div className="text-sm text-gray-600">Managed Tickets</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-amber-50 rounded-xl p-5 text-center border border-orange-100">
                <AlertTriangle className="w-8 h-8 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.ticketsEscalated}</div>
                <div className="text-sm text-gray-600">Escalations</div>
              </div>
              <div className="bg-gradient-to-br from-amber-50 to-yellow-50 rounded-xl p-5 text-center border border-amber-100">
                <Users className="w-8 h-8 text-amber-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">
                  {recentTickets.filter(t => t.status === 'open').length}
                </div>
                <div className="text-sm text-gray-600">Open System-wide</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-lime-50 rounded-xl p-5 text-center border border-yellow-100">
                <BarChart3 className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{performanceMetrics.userSatisfaction}</div>
                <div className="text-sm text-gray-600">System Satisfaction</div>
              </div>
            </div>

            {/* Admin Actions */}
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">Admin Actions</h4>
              <div className="flex flex-wrap gap-3">
                <button className="px-4 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg hover:bg-red-100 transition-colors">
                  Manage Users
                </button>
                <button className="px-4 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors">
                  System Reports
                </button>
                <button className="px-4 py-2 bg-purple-50 text-purple-700 border border-purple-200 rounded-lg hover:bg-purple-100 transition-colors">
                  Audit Logs
                </button>
                <button className="px-4 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg hover:bg-amber-100 transition-colors">
                  SLA Settings
                </button>
              </div>
            </div>
          </>
        );

      case 'officer':
        return (
          <>
            {/* Officer Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 text-center border border-blue-100">
                <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.ticketsAssigned}</div>
                <div className="text-sm text-gray-600">Assigned</div>
              </div>
              <div className="bg-gradient-to-br from-cyan-50 to-teal-50 rounded-xl p-5 text-center border border-cyan-100">
                <CheckCheck className="w-8 h-8 text-cyan-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.ticketsResolved}</div>
                <div className="text-sm text-gray-600">Resolved</div>
              </div>
              <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl p-5 text-center border border-teal-100">
                <Clock className="w-8 h-8 text-teal-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.averageResponseTime}</div>
                <div className="text-sm text-gray-600">Avg Response</div>
              </div>
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 text-center border border-emerald-100">
                <Zap className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{performanceMetrics.userSatisfaction}</div>
                <div className="text-sm text-gray-600">Satisfaction</div>
              </div>
            </div>

            {/* Current Workload */}
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">Current Workload</h4>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Open Tickets</span>
                  <span className="font-medium text-gray-900">{userStats.openTickets}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full" 
                    style={{ width: `${Math.min(100, (userStats.openTickets / 10) * 100)}%` }}
                  ></div>
                </div>
                <div className="flex justify-between items-center mt-4">
                  <span className="text-sm text-gray-600">Pending Information</span>
                  <span className="font-medium text-gray-900">{userStats.pendingTickets}</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-amber-500 h-2 rounded-full" 
                    style={{ width: `${Math.min(100, (userStats.pendingTickets / 5) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          </>
        );

      default: // Staff/User
        return (
          <>
            {/* User Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-emerald-50 to-green-50 rounded-xl p-5 text-center border border-emerald-100">
                <Ticket className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.ticketsSubmitted}</div>
                <div className="text-sm text-gray-600">Submitted</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-lime-50 rounded-xl p-5 text-center border border-green-100">
                <CheckSquare className="w-8 h-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.ticketsResolved}</div>
                <div className="text-sm text-gray-600">Resolved</div>
              </div>
              <div className="bg-gradient-to-br from-lime-50 to-yellow-50 rounded-xl p-5 text-center border border-lime-100">
                <FolderOpen className="w-8 h-8 text-lime-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.openTickets}</div>
                <div className="text-sm text-gray-600">Open</div>
              </div>
              <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-xl p-5 text-center border border-yellow-100">
                <Clock className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{userStats.averageResponseTime}</div>
                <div className="text-sm text-gray-600">Avg Wait Time</div>
              </div>
            </div>

            {/* Ticket Status Overview */}
            <div className="mt-6">
              <h4 className="font-semibold text-gray-900 mb-3">My Ticket Status</h4>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                    <span className="text-sm text-gray-600">Resolved</span>
                  </div>
                  <span className="font-medium text-gray-900">{userStats.ticketsResolved}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-gray-600">In Progress</span>
                  </div>
                  <span className="font-medium text-gray-900">{userStats.ticketsAssigned}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                    <span className="text-sm text-gray-600">Pending Info</span>
                  </div>
                  <span className="font-medium text-gray-900">{userStats.pendingTickets}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-sm text-gray-600">Escalated</span>
                  </div>
                  <span className="font-medium text-gray-900">{userStats.ticketsEscalated}</span>
                </div>
              </div>
            </div>
          </>
        );
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Success Message */}
      {showSuccess && (
        <div className="fixed top-4 right-4 z-50 animate-slide-down">
          <div className="flex items-center gap-3 px-6 py-4 bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-200 rounded-2xl shadow-lg">
            <CheckCircle className="w-6 h-6 text-emerald-600 flex-shrink-0" />
            <div>
              <p className="font-semibold text-emerald-900">Profile updated!</p>
              <p className="text-sm text-emerald-700">Your changes have been saved</p>
            </div>
          </div>
        </div>
      )}

      {/* Header with role-based gradient */}
      <div className="relative overflow-hidden rounded-2xl">
        <div className={`absolute inset-0 bg-gradient-to-r ${getRoleColor()} opacity-90`}></div>
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
        <div className="relative p-8 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-center gap-6">
              <div className="relative">
                <div className="w-24 h-24 rounded-2xl bg-white/20 backdrop-blur-sm border-2 border-white/30 flex items-center justify-center">
                  <User className="w-12 h-12 text-white" />
                </div>
                <div className="absolute -bottom-2 -right-2">
                  <div className={`p-3 rounded-full bg-white/20 backdrop-blur-sm border border-white/30 shadow-lg`}>
                    {getRoleIcon()}
                  </div>
                </div>
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">{user.full_name}</h1>
                <div className="flex items-center gap-3">
                  <div className="px-4 py-1.5 bg-white/20 backdrop-blur-sm rounded-full text-sm font-medium capitalize">
                    {user.role === 'user' ? 'Staff Member' : user.role}
                  </div>
                  <div className="flex items-center gap-1.5 text-white/80">
                    <Mail className="w-4 h-4" />
                    <span>{user.email}</span>
                  </div>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-6 py-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/30 rounded-xl font-medium transition-all duration-200 hover:scale-105 flex items-center gap-2 self-start md:self-center"
            >
              <Edit2 className="w-4 h-4" />
              {isEditing ? 'Cancel Editing' : 'Edit Profile'}
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tab Navigation */}
          <div className="bg-white rounded-2xl border border-gray-200 p-2 shadow-sm">
            <div className="flex space-x-1">
              <button
                onClick={() => setActiveTab('overview')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'overview'
                    ? 'bg-gradient-to-r from-emerald-50 to-green-50 text-emerald-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <Activity className="w-4 h-4" />
                  Overview
                </div>
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                  activeTab === 'activity'
                    ? 'bg-gradient-to-r from-blue-50 to-cyan-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <div className="flex items-center justify-center gap-2">
                  <FileText className="w-4 h-4" />
                  Recent Activity
                </div>
              </button>
              {(user.role === 'admin' || user.role === 'officer') && (
                <button
                  onClick={() => setActiveTab('performance')}
                  className={`flex-1 px-4 py-3 rounded-lg font-medium transition-all ${
                    activeTab === 'performance'
                      ? 'bg-gradient-to-r from-purple-50 to-pink-50 text-purple-700'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Performance
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Role-Specific Stats Card */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">
                    {user.role === 'admin' ? 'System Overview' :
                     user.role === 'officer' ? 'Support Dashboard' :
                     'My Support Tickets'}
                  </h2>
                  <div className={`p-2 rounded-lg ${
                    user.role === 'admin' ? 'bg-red-50 text-red-600' :
                    user.role === 'officer' ? 'bg-blue-50 text-blue-600' :
                    'bg-emerald-50 text-emerald-600'
                  }`}>
                    {user.role === 'admin' ? <Shield className="w-5 h-5" /> :
                     user.role === 'officer' ? <Award className="w-5 h-5" /> :
                     <HelpCircle className="w-5 h-5" />}
                  </div>
                </div>

                {loadingStats ? (
                  <div className="flex items-center justify-center py-8">
                    <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
                  </div>
                ) : (
                  renderRoleSpecificContent()
                )}
              </div>

              {/* Personal Information Card */}
              <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Personal Information</h2>
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                    <User className="w-5 h-5" />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {[
                    {
                      icon: <User className="w-5 h-5" />,
                      label: 'Full Name',
                      value: isEditing ? (
                        <input
                          type="text"
                          value={editedUser.full_name}
                          onChange={(e) => setEditedUser({ ...editedUser, full_name: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      ) : user.full_name,
                      color: 'emerald'
                    },
                    {
                      icon: <Mail className="w-5 h-5" />,
                      label: 'Email Address',
                      value: isEditing ? (
                        <input
                          type="email"
                          value={editedUser.email}
                          onChange={(e) => setEditedUser({ ...editedUser, email: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      ) : user.email,
                      color: 'green'
                    },
                    {
                      icon: <Building className="w-5 h-5" />,
                      label: 'Department',
                      value: isEditing ? (
                        <input
                          type="text"
                          value={editedUser.department}
                          onChange={(e) => setEditedUser({ ...editedUser, department: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      ) : user.department,
                      color: 'lime'
                    },
                    {
                      icon: <MapPin className="w-5 h-5" />,
                      label: 'Location',
                      value: isEditing ? (
                        <input
                          type="text"
                          value={editedUser.location || ''}
                          onChange={(e) => setEditedUser({ ...editedUser, location: e.target.value })}
                          placeholder="Enter location"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      ) : user.location || 'Not specified',
                      color: 'emerald'
                    },
                    {
                      icon: <Phone className="w-5 h-5" />,
                      label: 'Phone',
                      value: isEditing ? (
                        <input
                          type="tel"
                          value={editedUser.phone || ''}
                          onChange={(e) => setEditedUser({ ...editedUser, phone: e.target.value })}
                          placeholder="Enter phone number"
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                        />
                      ) : user.phone || 'Not provided',
                      color: 'green'
                    },
                    {
                      icon: <Shield className="w-5 h-5" />,
                      label: 'Account Status',
                      value: (
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${user.is_active ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                          <span className="font-medium">{user.is_active ? 'Active' : 'Inactive'}</span>
                        </div>
                      ),
                      color: 'gray'
                    },
                  ].map((field, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className={`p-2 rounded-lg ${
                          field.color === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                          field.color === 'green' ? 'bg-green-50 text-green-600' :
                          field.color === 'lime' ? 'bg-lime-50 text-lime-600' :
                          field.color === 'gray' ? 'bg-gray-50 text-gray-600' :
                          'bg-green-50 text-green-600'
                        }`}>
                          {field.icon}
                        </div>
                        <span className="text-sm font-medium text-gray-500">{field.label}</span>
                      </div>
                      <div className="pl-10">
                        {typeof field.value === 'string' ? (
                          <p className="text-gray-900 font-medium">{field.value}</p>
                        ) : field.value}
                      </div>
                    </div>
                  ))}
                </div>

                {isEditing && (
                  <div className="mt-6 pt-6 border-t border-gray-200 flex gap-3">
                    <button
                      onClick={handleSave}
                      className="px-6 py-3 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-medium rounded-xl hover:from-emerald-700 hover:to-green-700 transition-all duration-200 shadow-md hover:shadow-lg flex items-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Save Changes
                    </button>
                    <button
                      onClick={handleCancel}
                      className="px-6 py-3 bg-gray-100 text-gray-700 font-medium rounded-xl hover:bg-gray-200 transition-all duration-200"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'activity' && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                {user.role === 'admin' ? 'Recent System Activity' :
                 user.role === 'officer' ? 'Recent Assignments' :
                 'My Recent Tickets'}
              </h2>
              
              {recentTickets.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <Ticket className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                  <p>No recent activity found</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentTickets.map((ticket) => (
                    <div key={ticket.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium text-gray-900">{ticket.ticket_number}</span>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            ticket.status === 'resolved' ? 'bg-emerald-100 text-emerald-800' :
                            ticket.status === 'open' ? 'bg-blue-100 text-blue-800' :
                            ticket.status === 'escalated' ? 'bg-red-100 text-red-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {ticket.status.replace('_', ' ')}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600">{ticket.subject}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(ticket.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {ticket.category}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'performance' && (user.role === 'admin' || user.role === 'officer') && (
            <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Performance Metrics</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-xl p-5 border border-blue-100">
                  <div className="text-3xl font-bold text-gray-900 mb-2">{performanceMetrics.avgResolutionHours}h</div>
                  <p className="text-sm text-gray-600">Average Resolution Time</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 border border-green-100">
                  <div className="text-3xl font-bold text-gray-900 mb-2">{performanceMetrics.userSatisfaction}</div>
                  <p className="text-sm text-gray-600">User Satisfaction Rate</p>
                </div>
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-5 border border-amber-100">
                  <div className="text-3xl font-bold text-gray-900 mb-2">{performanceMetrics.reopenedTickets}</div>
                  <p className="text-sm text-gray-600">Reopened Tickets</p>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">
                  {user.role === 'admin' 
                    ? 'System performance metrics are updated daily. Monitor SLA compliance and team productivity.'
                    : 'Your performance metrics help track efficiency and customer satisfaction. Aim for resolution times under 8 hours.'}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column - Quick Actions & Info */}
        <div className="space-y-6">
          {/* Role-Based Quick Actions */}
          <div className={`bg-gradient-to-br ${
            user.role === 'admin' ? 'from-red-50 to-orange-50' :
            user.role === 'officer' ? 'from-blue-50 to-cyan-50' :
            'from-emerald-50 to-green-50'
          } rounded-2xl border ${
            user.role === 'admin' ? 'border-red-100' :
            user.role === 'officer' ? 'border-blue-100' :
            'border-emerald-100'
          } p-6 shadow-sm`}>
            <h3 className="font-bold text-gray-900 mb-4">
              {user.role === 'admin' ? 'Admin Actions' :
               user.role === 'officer' ? 'Quick Tools' :
               'Quick Actions'}
            </h3>
            <div className="space-y-3">
              <button
                onClick={() => window.location.hash = '#change-password'}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-emerald-300 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
              >
                <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                  <Key className="w-4 h-4" />
                </div>
                <span className="font-medium text-gray-900">Change Password</span>
              </button>
              
              {user.role === 'admin' && (
                <>
                  <button
                    onClick={() => alert('User Management')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-red-300 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                  >
                    <div className="p-2 bg-red-50 rounded-lg text-red-600">
                      <Users className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900">Manage Users</span>
                  </button>
                  <button
                    onClick={() => alert('System Reports')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-orange-300 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                  >
                    <div className="p-2 bg-orange-50 rounded-lg text-orange-600">
                      <BarChart3 className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900">System Reports</span>
                  </button>
                </>
              )}
              
              {user.role === 'officer' && (
                <>
                  <button
                    onClick={() => alert('Ticket Queue')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-blue-300 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                  >
                    <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                      <Ticket className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900">View Ticket Queue</span>
                  </button>
                  <button
                    onClick={() => alert('Escalated Tickets')}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-cyan-300 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
                  >
                    <div className="p-2 bg-cyan-50 rounded-lg text-cyan-600">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-gray-900">Escalated Tickets</span>
                  </button>
                </>
              )}
              
              <button
                onClick={() => alert('New Ticket')}
                className="w-full flex items-center gap-3 px-4 py-3 bg-white border border-gray-200 rounded-xl hover:border-green-300 hover:shadow-md transition-all duration-200 hover:scale-[1.02]"
              >
                <div className="p-2 bg-green-50 rounded-lg text-green-600">
                  <FileText className="w-4 h-4" />
                </div>
                <span className="font-medium text-gray-900">
                  {user.role === 'user' ? 'Create New Ticket' : 'Quick Actions'}
                </span>
              </button>
            </div>
          </div>

          {/* Account Status */}
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
            <h3 className="font-bold text-gray-900 mb-4">Account Status</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-emerald-50 rounded-lg text-emerald-600">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Member Since</p>
                    <p className="font-medium text-gray-900">{userStats.memberSince}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-50 rounded-lg text-green-600">
                    <Clock className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Last Active</p>
                    <p className="font-medium text-gray-900">{userStats.lastActive}</p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-lime-50 rounded-lg text-lime-600">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Account Status</p>
                    <p className="font-medium text-gray-900">
                      <span className={`px-2 py-1 rounded-full text-xs ${user.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Role Badge */}
          <div className={`rounded-2xl p-6 text-white shadow-lg bg-gradient-to-r ${getRoleColor()}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg mb-1">Account Type</h3>
                <p className="text-white/90 text-sm capitalize">
                  {user.role === 'user' ? 'Staff Member' : user.role}
                </p>
              </div>
              <div className="p-3 bg-white/20 backdrop-blur-sm rounded-xl">
                {getRoleIcon()}
              </div>
            </div>
            <div className="mt-4 text-sm text-white/80">
              <p>
                {user.role === 'admin' ? 'Full system administrator with complete access to all features and user management.' :
                 user.role === 'officer' ? 'ICT Support Officer with ticket management, resolution, and escalation capabilities.' :
                 'Staff member with ticket submission and tracking capabilities.'}
              </p>
            </div>
          </div>

          {/* Auto-update Status */}
          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6">
            <div className="flex items-center gap-2 mb-3">
              <RefreshCw className="w-4 h-4 text-emerald-600" />
              <p className="text-sm font-medium text-gray-900">Live Updates</p>
            </div>
            <p className="text-sm text-gray-600">
              Statistics update automatically. Last refreshed: {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;