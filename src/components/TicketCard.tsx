import React from 'react';
import { Ticket, TicketPriority, TicketStatus } from '@/types';
import {
  Clock,
  User,
  MapPin,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  MessageSquare,
  Calendar,
} from 'lucide-react';

interface TicketCardProps {
  ticket: Ticket;
  onClick: () => void;
  showAssignee?: boolean;
  showRequester?: boolean;
  compact?: boolean;
}

const TicketCard: React.FC<TicketCardProps> = ({
  ticket,
  onClick,
  showAssignee = true,
  showRequester = true,
  compact = false,
}) => {
  const priorityConfig: Record<TicketPriority, { color: string; bg: string; label: string }> = {
    low: { color: 'text-gray-600', bg: 'bg-gray-100', label: 'Low' },
    medium: { color: 'text-blue-600', bg: 'bg-blue-100', label: 'Medium' },
    high: { color: 'text-orange-600', bg: 'bg-orange-100', label: 'High' },
    critical: { color: 'text-red-600', bg: 'bg-red-100', label: 'Critical' },
  };

  const statusConfig: Record<TicketStatus, { color: string; bg: string; label: string; icon: React.ReactNode }> = {
    open: { color: 'text-yellow-700', bg: 'bg-yellow-100', label: 'Open', icon: <Clock className="w-3 h-3" /> },
    assigned: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'Assigned', icon: <User className="w-3 h-3" /> },
    in_progress: { color: 'text-indigo-700', bg: 'bg-indigo-100', label: 'In Progress', icon: <ArrowUpRight className="w-3 h-3" /> },
    pending_info: { color: 'text-purple-700', bg: 'bg-purple-100', label: 'Pending Info', icon: <MessageSquare className="w-3 h-3" /> },
    escalated: { color: 'text-red-700', bg: 'bg-red-100', label: 'Escalated', icon: <AlertTriangle className="w-3 h-3" /> },
    resolved: { color: 'text-green-700', bg: 'bg-green-100', label: 'Resolved', icon: <CheckCircle className="w-3 h-3" /> },
    closed: { color: 'text-gray-700', bg: 'bg-gray-100', label: 'Closed', icon: <CheckCircle className="w-3 h-3" /> },
  };

  const categoryIcons: Record<string, string> = {
    hardware: '💻',
    software: '📀',
    network: '🌐',
    email: '📧',
    phone: '📱',
    printer: '🖨️',
    other: '📋',
  };

  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[ticket.status];

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  };

  const isSLABreached = ticket.sla_deadline && new Date(ticket.sla_deadline) < new Date() && !['resolved', 'closed'].includes(ticket.status);

  if (compact) {
    return (
      <button
        onClick={onClick}
        className="w-full text-left p-3 bg-white border border-gray-200 rounded-lg hover:border-green-300 hover:shadow-sm transition-all min-h-[44px]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono text-gray-500">{ticket.ticket_number}</span>
              <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-xs font-medium ${status.bg} ${status.color}`}>
                {status.icon}
                {status.label}
              </span>
            </div>
            <p className="text-sm font-medium text-gray-900 truncate">{ticket.title}</p>
          </div>
          <span className={`px-2 py-0.5 rounded text-xs font-medium ${priority.bg} ${priority.color}`}>
            {priority.label}
          </span>
        </div>
      </button>
    );
  }

  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-4 sm:p-4 bg-white border rounded-xl hover:shadow-md transition-all min-h-[44px] ${
        isSLABreached ? 'border-red-300 bg-red-50/30' : 'border-gray-200 hover:border-green-300'
      }`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-lg">{categoryIcons[ticket.category]}</span>
          <span className="text-sm font-mono text-gray-500">{ticket.ticket_number}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded-full text-xs font-medium ${priority.bg} ${priority.color}`}>
            {priority.label}
          </span>
          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
            {status.icon}
            {status.label}
          </span>
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="font-semibold text-gray-900 mb-1">{ticket.title}</h3>
      <p className="text-sm text-gray-600 line-clamp-2 mb-3">{ticket.description}</p>

      {/* Meta Info */}
      <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {showRequester && (
          <div className="flex items-center gap-1">
            <User className="w-3.5 h-3.5" />
            <span>{ticket.requester_name}</span>
          </div>
        )}
        {ticket.requester_department && (
          <div className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" />
            <span>{ticket.requester_department}</span>
          </div>
        )}
        <div className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5" />
          <span>{formatDate(ticket.created_at)}</span>
        </div>
      </div>

      {/* Assignee / SLA Warning */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        {showAssignee && ticket.assigned_to_name ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center">
              <span className="text-xs font-medium text-green-700">
                {ticket.assigned_to_name.split(' ').map(n => n[0]).join('')}
              </span>
            </div>
            <span className="text-xs text-gray-600">{ticket.assigned_to_name}</span>
          </div>
        ) : showAssignee ? (
          <span className="text-xs text-gray-400 italic">Unassigned</span>
        ) : (
          <div />
        )}
        
        {isSLABreached && (
          <div className="flex items-center gap-1 text-red-600">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-xs font-medium">SLA Breached</span>
          </div>
        )}
      </div>
    </button>
  );
};

export default TicketCard;
