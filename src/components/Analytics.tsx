import React from 'react';
import { Ticket, User } from '@/types';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  BarChart3,
  PieChart,
} from 'lucide-react';

interface AnalyticsProps {
  tickets: Ticket[];
  officers: User[];
}

const Analytics: React.FC<AnalyticsProps> = ({ tickets, officers }) => {
  // Calculate metrics
  const totalTickets = tickets.length;
  const resolvedTickets = tickets.filter((t) => t.status === 'resolved' || t.status === 'closed').length;
  const openTickets = tickets.filter((t) => t.status === 'open').length;
  const escalatedTickets = tickets.filter((t) => t.status === 'escalated').length;
  const resolutionRate = totalTickets > 0 ? Math.round((resolvedTickets / totalTickets) * 100) : 0;

  // Calculate average resolution time (mock data for demo)
  const avgResolutionHours = 4.5;

  // Tickets by category
  const categoryStats = [
    { category: 'Hardware', count: tickets.filter((t) => t.category === 'hardware').length, color: '#3B82F6' },
    { category: 'Software', count: tickets.filter((t) => t.category === 'software').length, color: '#8B5CF6' },
    { category: 'Network', count: tickets.filter((t) => t.category === 'network').length, color: '#10B981' },
    { category: 'Email', count: tickets.filter((t) => t.category === 'email').length, color: '#F59E0B' },
    { category: 'Printer', count: tickets.filter((t) => t.category === 'printer').length, color: '#EF4444' },
    { category: 'Phone', count: tickets.filter((t) => t.category === 'phone').length, color: '#EC4899' },
    { category: 'Other', count: tickets.filter((t) => t.category === 'other').length, color: '#6B7280' },
  ].filter((c) => c.count > 0);

  // Tickets by priority
  const priorityStats = [
    { priority: 'Critical', count: tickets.filter((t) => t.priority === 'critical').length, color: '#EF4444' },
    { priority: 'High', count: tickets.filter((t) => t.priority === 'high').length, color: '#F97316' },
    { priority: 'Medium', count: tickets.filter((t) => t.priority === 'medium').length, color: '#3B82F6' },
    { priority: 'Low', count: tickets.filter((t) => t.priority === 'low').length, color: '#6B7280' },
  ];

  // Officer workload
  const officerWorkload = officers
    .filter((u) => u.role === 'officer')
    .map((officer) => ({
      name: officer.full_name,
      assigned: tickets.filter((t) => t.assigned_to === officer.id && !['resolved', 'closed'].includes(t.status)).length,
      resolved: tickets.filter((t) => t.assigned_to === officer.id && ['resolved', 'closed'].includes(t.status)).length,
    }));

  // Weekly trend (mock data)
  const weeklyTrend = [
    { day: 'Mon', tickets: 12 },
    { day: 'Tue', tickets: 8 },
    { day: 'Wed', tickets: 15 },
    { day: 'Thu', tickets: 10 },
    { day: 'Fri', tickets: 7 },
    { day: 'Sat', tickets: 3 },
    { day: 'Sun', tickets: 2 },
  ];
  const maxWeeklyTickets = Math.max(...weeklyTrend.map((d) => d.tickets));

  const statCards = [
    {
      label: 'Total Tickets',
      value: totalTickets,
      change: '+12%',
      trend: 'up',
      icon: BarChart3,
      color: 'bg-blue-500',
    },
    {
      label: 'Resolution Rate',
      value: `${resolutionRate}%`,
      change: '+5%',
      trend: 'up',
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      label: 'Avg. Resolution Time',
      value: `${avgResolutionHours}h`,
      change: '-15%',
      trend: 'down',
      icon: Clock,
      color: 'bg-purple-500',
    },
    {
      label: 'Escalations',
      value: escalatedTickets,
      change: '-8%',
      trend: 'down',
      icon: AlertTriangle,
      color: 'bg-red-500',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
        <p className="text-gray-500 mt-1">Monitor system performance and ticket metrics</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-200 p-5"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className={`flex items-center gap-1 text-sm ${
                  stat.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.trend === 'up' ? (
                    <TrendingUp className="w-4 h-4" />
                  ) : (
                    <TrendingDown className="w-4 h-4" />
                  )}
                  {stat.change}
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Weekly Trend */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Weekly Ticket Volume</h3>
          <div className="flex items-end justify-between gap-2 h-48">
            {weeklyTrend.map((day) => (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-2">
                <div
                  className="w-full bg-green-500 rounded-t-lg transition-all hover:bg-green-600"
                  style={{ height: `${(day.tickets / maxWeeklyTickets) * 100}%`, minHeight: '8px' }}
                />
                <span className="text-xs text-gray-500">{day.day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Category Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Tickets by Category</h3>
          <div className="space-y-4">
            {categoryStats.map((cat) => (
              <div key={cat.category} className="flex items-center gap-4">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: cat.color }}
                />
                <span className="text-sm text-gray-600 w-24">{cat.category}</span>
                <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(cat.count / totalTickets) * 100}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-900 w-8 text-right">
                  {cat.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Priority Distribution */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Tickets by Priority</h3>
          <div className="flex items-center justify-center">
            <div className="relative w-48 h-48">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                {priorityStats.reduce((acc, stat, idx) => {
                  const total = priorityStats.reduce((sum, s) => sum + s.count, 0);
                  const percentage = total > 0 ? (stat.count / total) * 100 : 0;
                  const previousPercentage = acc.offset;
                  const circumference = 2 * Math.PI * 40;
                  const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
                  const rotation = (previousPercentage / 100) * 360 - 90;

                  acc.elements.push(
                    <circle
                      key={stat.priority}
                      cx="50"
                      cy="50"
                      r="40"
                      fill="none"
                      stroke={stat.color}
                      strokeWidth="20"
                      strokeDasharray={strokeDasharray}
                      transform={`rotate(${rotation} 50 50)`}
                    />
                  );
                  acc.offset += percentage;
                  return acc;
                }, { elements: [] as React.ReactNode[], offset: 0 }).elements}
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-2xl font-bold text-gray-900">{totalTickets}</p>
                  <p className="text-xs text-gray-500">Total</p>
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {priorityStats.map((stat) => (
              <div key={stat.priority} className="flex items-center gap-2">
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
                <span className="text-sm text-gray-600">{stat.priority}</span>
                <span className="text-sm font-medium text-gray-900">({stat.count})</span>
              </div>
            ))}
          </div>
        </div>

        {/* Officer Workload */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Officer Workload</h3>
          <div className="space-y-4">
            {officerWorkload.map((officer) => (
              <div key={officer.name} className="flex items-center gap-4">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-green-700">
                    {officer.name.split(' ').map((n) => n[0]).join('')}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{officer.name}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-blue-600">
                      {officer.assigned} assigned
                    </span>
                    <span className="text-xs text-green-600">
                      {officer.resolved} resolved
                    </span>
                  </div>
                </div>
                <div className="w-24 h-2 bg-gray-100 rounded-full overflow-hidden flex">
                  <div
                    className="h-full bg-blue-500"
                    style={{ width: `${(officer.assigned / (officer.assigned + officer.resolved + 1)) * 100}%` }}
                  />
                  <div
                    className="h-full bg-green-500"
                    style={{ width: `${(officer.resolved / (officer.assigned + officer.resolved + 1)) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SLA Compliance */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">SLA Compliance by Priority</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { priority: 'Critical', target: '2h', compliance: 78, color: 'text-red-600' },
            { priority: 'High', target: '4h', compliance: 85, color: 'text-orange-600' },
            { priority: 'Medium', target: '8h', compliance: 92, color: 'text-blue-600' },
            { priority: 'Low', target: '24h', compliance: 98, color: 'text-gray-600' },
          ].map((sla) => (
            <div key={sla.priority} className="text-center">
              <div className="relative w-24 h-24 mx-auto mb-3">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke="#e5e7eb"
                    strokeWidth="8"
                    fill="none"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    stroke={sla.compliance >= 90 ? '#22c55e' : sla.compliance >= 80 ? '#f59e0b' : '#ef4444'}
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 40 * (sla.compliance / 100)} ${2 * Math.PI * 40}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-gray-900">{sla.compliance}%</span>
                </div>
              </div>
              <p className={`font-medium ${sla.color}`}>{sla.priority}</p>
              <p className="text-sm text-gray-500">Target: {sla.target}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
