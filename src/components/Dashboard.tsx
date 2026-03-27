import React from 'react';
import { Ticket, TicketStats, UserRole } from '@/types';
import TicketCard from './TicketCard';
import {
  Ticket as TicketIcon,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
} from 'lucide-react';

interface DashboardProps {
  stats: TicketStats;
  recentTickets: Ticket[];
  userRole: UserRole;
  onTicketClick: (ticket: Ticket) => void;
  onViewChange: (view: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  stats,
  recentTickets,
  userRole,
  onTicketClick,
  onViewChange,
}) => {
  const statCards = [
    {
      label: 'Total Tickets',
      value: stats.total,
      icon: TicketIcon,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
    },
    {
      label: 'Open',
      value: stats.open,
      icon: Clock,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      textColor: 'text-yellow-600',
    },
    {
      label: 'In Progress',
      value: stats.in_progress + stats.assigned,
      icon: ArrowUpRight,
      color: 'bg-indigo-500',
      bgColor: 'bg-indigo-50',
      textColor: 'text-indigo-600',
    },
    {
      label: 'Resolved',
      value: stats.resolved,
      icon: CheckCircle,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
    },
    {
      label: 'Escalated',
      value: stats.escalated,
      icon: AlertTriangle,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      textColor: 'text-red-600',
    },
  ];

  const quickActions = {
    staff: [
      { label: 'Submit New Ticket', view: 'new-ticket', icon: TicketIcon, color: 'bg-green-600' },
      { label: 'View My Tickets', view: 'my-tickets', icon: Clock, color: 'bg-blue-600' },
      { label: 'Knowledge Base', view: 'knowledge-base', icon: BarChart3, color: 'bg-purple-600' },
    ],
    officer: [
      { label: 'View Queue', view: 'ticket-queue', icon: TicketIcon, color: 'bg-green-600' },
      { label: 'My Assignments', view: 'my-assignments', icon: Users, color: 'bg-blue-600' },
      { label: 'Knowledge Base', view: 'knowledge-base', icon: BarChart3, color: 'bg-purple-600' },
    ],
    admin: [
      { label: 'All Tickets', view: 'all-tickets', icon: TicketIcon, color: 'bg-green-600' },
      { label: 'Escalations', view: 'escalations', icon: AlertTriangle, color: 'bg-red-600' },
      { label: 'Analytics', view: 'analytics', icon: TrendingUp, color: 'bg-blue-600' },
      { label: 'User Management', view: 'users', icon: Users, color: 'bg-purple-600' },
    ],
  };

  const roleWelcome = {
    staff: 'Welcome to the ICT Support Portal',
    officer: 'ICT Officer Dashboard',
    admin: 'System Administrator Dashboard',
  };

  const roleDescription = {
    staff: 'Submit and track your ICT support requests',
    officer: 'Manage and resolve assigned tickets',
    admin: 'Oversee all system operations and escalations',
  };

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white">
        <h1 className="text-2xl font-bold mb-2">{roleWelcome[userRole]}</h1>
        <p className="text-green-100">{roleDescription[userRole]}</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${stat.bgColor} rounded-lg flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${stat.textColor}`} />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {quickActions[userRole].map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.view}
                onClick={() => onViewChange(action.view)}
                className={`${action.color} text-white rounded-xl p-4 hover:opacity-90 transition-opacity text-left`}
              >
                <Icon className="w-6 h-6 mb-2" />
                <p className="font-medium">{action.label}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recent Tickets */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Recent Tickets</h2>
          <button
            onClick={() => onViewChange(userRole === 'staff' ? 'my-tickets' : 'all-tickets')}
            className="text-sm text-green-600 hover:text-green-700 font-medium"
          >
            View All
          </button>
        </div>
        <div className="p-4">
          {recentTickets.length === 0 ? (
            <div className="text-center py-8">
              <TicketIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No tickets yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {recentTickets.slice(0, 6).map((ticket) => (
                <TicketCard
                  key={ticket.id}
                  ticket={ticket}
                  onClick={() => onTicketClick(ticket)}
                  showAssignee={userRole !== 'staff'}
                  showRequester={userRole !== 'staff'}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Performance Metrics (Admin/Officer only) */}
      {(userRole === 'admin' || userRole === 'officer') && (
        <div className="grid md:grid-cols-2 gap-6">
          {/* SLA Compliance */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">SLA Compliance</h3>
            <div className="flex items-center justify-center">
              <div className="relative w-32 h-32">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#e5e7eb"
                    strokeWidth="12"
                    fill="none"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#22c55e"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56 * 0.85} ${2 * Math.PI * 56}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">85%</span>
                </div>
              </div>
            </div>
            <p className="text-center text-sm text-gray-500 mt-4">
              Tickets resolved within SLA
            </p>
          </div>

          {/* Ticket Categories */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tickets by Category</h3>
            <div className="space-y-3">
              {[
                { category: 'Hardware', count: 12, color: 'bg-blue-500' },
                { category: 'Software', count: 8, color: 'bg-purple-500' },
                { category: 'Network', count: 15, color: 'bg-green-500' },
                { category: 'Email', count: 6, color: 'bg-yellow-500' },
                { category: 'Printer', count: 4, color: 'bg-red-500' },
              ].map((item) => (
                <div key={item.category} className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${item.color}`} />
                  <span className="text-sm text-gray-600 flex-1">{item.category}</span>
                  <span className="text-sm font-medium text-gray-900">{item.count}</span>
                  <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${item.color}`}
                      style={{ width: `${(item.count / 15) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
