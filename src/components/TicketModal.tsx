import React, { useState } from 'react';
import { Ticket, TicketNote, User, TicketStatus, UserRole } from '@/types';
import {
  X,
  Clock,
  User as UserIcon,
  MapPin,
  Phone,
  Mail,
  Calendar,
  AlertTriangle,
  CheckCircle,
  ArrowUpRight,
  MessageSquare,
  Send,
  UserPlus,
  Flag,
} from 'lucide-react';

interface TicketModalProps {
  ticket: Ticket;
  notes: TicketNote[];
  officers: User[];
  currentUser: User;
  onClose: () => void;
  onAddNote: (content: string, isInternal: boolean) => void;
  onAssign: (officerId: string) => void;
  onUpdateStatus: (status: TicketStatus) => void;
  onEscalate: (reason: string) => void;
  onResolve: (resolution: string) => void;
}

const TicketModal: React.FC<TicketModalProps> = ({
  ticket,
  notes,
  officers,
  currentUser,
  onClose,
  onAddNote,
  onAssign,
  onUpdateStatus,
  onEscalate,
  onResolve,
}) => {
  const [newNote, setNewNote] = useState('');
  const [isInternalNote, setIsInternalNote] = useState(false);
  const [showAssignMenu, setShowAssignMenu] = useState(false);
  const [showEscalateModal, setShowEscalateModal] = useState(false);
  const [showResolveModal, setShowResolveModal] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');
  const [resolutionNotes, setResolutionNotes] = useState('');

  const priorityConfig = {
    low: { color: 'text-gray-600', bg: 'bg-gray-100', label: 'Low' },
    medium: { color: 'text-blue-600', bg: 'bg-blue-100', label: 'Medium' },
    high: { color: 'text-orange-600', bg: 'bg-orange-100', label: 'High' },
    critical: { color: 'text-red-600', bg: 'bg-red-100', label: 'Critical' },
  };

  const statusConfig: Record<TicketStatus, { color: string; bg: string; label: string }> = {
    open: { color: 'text-yellow-700', bg: 'bg-yellow-100', label: 'Open' },
    assigned: { color: 'text-blue-700', bg: 'bg-blue-100', label: 'Assigned' },
    in_progress: { color: 'text-indigo-700', bg: 'bg-indigo-100', label: 'In Progress' },
    pending_info: { color: 'text-purple-700', bg: 'bg-purple-100', label: 'Pending Info' },
    escalated: { color: 'text-red-700', bg: 'bg-red-100', label: 'Escalated' },
    resolved: { color: 'text-green-700', bg: 'bg-green-100', label: 'Resolved' },
    closed: { color: 'text-gray-700', bg: 'bg-gray-100', label: 'Closed' },
  };

  const priority = priorityConfig[ticket.priority];
  const status = statusConfig[ticket.status];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSubmitNote = () => {
    if (newNote.trim()) {
      onAddNote(newNote.trim(), isInternalNote);
      setNewNote('');
    }
  };

  const handleEscalate = () => {
    if (escalationReason.trim()) {
      onEscalate(escalationReason.trim());
      setShowEscalateModal(false);
      setEscalationReason('');
    }
  };

  const handleResolve = () => {
    if (resolutionNotes.trim()) {
      onResolve(resolutionNotes.trim());
      setShowResolveModal(false);
      setResolutionNotes('');
    }
  };

  const canAssign = currentUser.role === 'officer' || currentUser.role === 'admin';
  const canEscalate = currentUser.role === 'officer' && !['resolved', 'closed', 'escalated'].includes(ticket.status);
  const canResolve = (currentUser.role === 'officer' || currentUser.role === 'admin') && !['resolved', 'closed'].includes(ticket.status);
  const canChangeStatus = currentUser.role === 'officer' || currentUser.role === 'admin';

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center overflow-y-auto p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-4 max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-gray-200">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-sm font-mono text-gray-500">{ticket.ticket_number}</span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${priority.bg} ${priority.color}`}>
                {priority.label}
              </span>
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
                {status.label}
              </span>
            </div>
            <h2 className="text-xl font-bold text-gray-900">{ticket.title}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-gray-200 max-h-[80vh] overflow-hidden">
          {/* Main Content */}
          <div className="lg:col-span-2 p-4 lg:p-6 overflow-y-auto max-h-[60vh] lg:max-h-none">
            {/* Description */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
              <p className="text-gray-600 whitespace-pre-wrap">{ticket.description}</p>
            </div>

            {/* Resolution Notes */}
            {ticket.resolution_notes && (
              <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="text-sm font-semibold text-green-800 mb-2 flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Resolution
                </h3>
                <p className="text-green-700 text-sm">{ticket.resolution_notes}</p>
              </div>
            )}

            {/* Escalation Info */}
            {ticket.status === 'escalated' && ticket.escalation_reason && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                <h3 className="text-sm font-semibold text-red-800 mb-2 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" />
                  Escalation Reason
                </h3>
                <p className="text-red-700 text-sm">{ticket.escalation_reason}</p>
                {ticket.escalated_to_name && (
                  <p className="text-red-600 text-xs mt-2">Escalated to: {ticket.escalated_to_name}</p>
                )}
              </div>
            )}

            {/* Activity / Notes */}
            <div>
              <h3 className="text-sm font-semibold text-gray-700 mb-4">Activity</h3>
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {notes.length === 0 ? (
                  <p className="text-sm text-gray-400 italic">No activity yet</p>
                ) : (
                  notes.map((note) => (
                    <div
                      key={note.id}
                      className={`p-3 rounded-lg ${
                        note.is_internal ? 'bg-yellow-50 border border-yellow-200' : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-gray-900">{note.user_name}</span>
                          <span className="text-xs text-gray-400 capitalize">({note.user_role})</span>
                          {note.is_internal && (
                            <span className="text-xs bg-yellow-200 text-yellow-800 px-1.5 py-0.5 rounded">
                              Internal
                            </span>
                          )}
                        </div>
                        <span className="text-xs text-gray-400">{formatDate(note.created_at)}</span>
                      </div>
                      <p className="text-sm text-gray-600">{note.content}</p>
                    </div>
                  ))
                )}
              </div>

              {/* Add Note */}
              {currentUser.role !== 'staff' && (
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2 mb-2">
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={isInternalNote}
                        onChange={(e) => setIsInternalNote(e.target.checked)}
                        className="rounded border-gray-300 text-green-600 focus:ring-green-500"
                      />
                      Internal note (not visible to requester)
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newNote}
                      onChange={(e) => setNewNote(e.target.value)}
                      placeholder="Add a note..."
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500"
                      onKeyPress={(e) => e.key === 'Enter' && handleSubmitNote()}
                    />
                    <button
                      onClick={handleSubmitNote}
                      disabled={!newNote.trim()}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="p-4 lg:p-6 bg-gray-50 overflow-y-auto max-h-[30vh] lg:max-h-none">
            {/* Requester Info */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Requester</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm">
                  <UserIcon className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-900">{ticket.requester_name}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{ticket.requester_email}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span className="text-gray-600">{ticket.requester_department}</span>
                </div>
                {ticket.requester_phone && (
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <span className="text-gray-600">{ticket.requester_phone}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Assignment */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Assigned To</h3>
              {ticket.assigned_to_name ? (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-medium text-green-700">
                      {ticket.assigned_to_name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                  <span className="text-sm text-gray-900">{ticket.assigned_to_name}</span>
                </div>
              ) : (
                <p className="text-sm text-gray-400 italic">Unassigned</p>
              )}
              
              {canAssign && (
                <div className="relative mt-2">
                  <button
                    onClick={() => setShowAssignMenu(!showAssignMenu)}
                    className="text-sm text-green-600 hover:text-green-700 flex items-center gap-1"
                  >
                    <UserPlus className="w-4 h-4" />
                    {ticket.assigned_to_name ? 'Reassign' : 'Assign'}
                  </button>
                  
                  {showAssignMenu && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowAssignMenu(false)} />
                      <div className="absolute left-0 mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                        {officers.map((officer) => (
                          <button
                            key={officer.id}
                            onClick={() => {
                              onAssign(officer.id);
                              setShowAssignMenu(false);
                            }}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-gray-50"
                          >
                            {officer.full_name}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Dates */}
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-gray-700 mb-3">Timeline</h3>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-gray-500">Created</span>
                  <span className="text-gray-900">{formatDate(ticket.created_at)}</span>
                </div>
                {ticket.sla_deadline && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">SLA Deadline</span>
                    <span className={new Date(ticket.sla_deadline) < new Date() ? 'text-red-600 font-medium' : 'text-gray-900'}>
                      {formatDate(ticket.sla_deadline)}
                    </span>
                  </div>
                )}
                {ticket.resolved_at && (
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500">Resolved</span>
                    <span className="text-green-600">{formatDate(ticket.resolved_at)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Actions */}
            {(canChangeStatus || canEscalate || canResolve) && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-gray-700 mb-3">Actions</h3>
                
                {canChangeStatus && !['resolved', 'closed'].includes(ticket.status) && (
                  <select
                    value={ticket.status}
                    onChange={(e) => onUpdateStatus(e.target.value as TicketStatus)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-green-500"
                  >
                    <option value="open">Open</option>
                    <option value="assigned">Assigned</option>
                    <option value="in_progress">In Progress</option>
                    <option value="pending_info">Pending Info</option>
                  </select>
                )}

                {canResolve && (
                  <button
                    onClick={() => setShowResolveModal(true)}
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Resolve Ticket
                  </button>
                )}

                {canEscalate && (
                  <button
                    onClick={() => setShowEscalateModal(true)}
                    className="w-full px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
                  >
                    <Flag className="w-4 h-4" />
                    Escalate
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Escalate Modal */}
      {showEscalateModal && (
        <div className="fixed inset-0 bg-black/50 z-60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Escalate Ticket</h3>
            <p className="text-sm text-gray-600 mb-4">
              This will escalate the ticket to the System Administrator. Please provide a reason.
            </p>
            <textarea
              value={escalationReason}
              onChange={(e) => setEscalationReason(e.target.value)}
              placeholder="Reason for escalation..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowEscalateModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleEscalate}
                disabled={!escalationReason.trim()}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
              >
                Escalate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resolve Modal */}
      {showResolveModal && (
        <div className="fixed inset-0 bg-black/50 z-60 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">Resolve Ticket</h3>
            <p className="text-sm text-gray-600 mb-4">
              Please provide resolution notes describing how the issue was resolved.
            </p>
            <textarea
              value={resolutionNotes}
              onChange={(e) => setResolutionNotes(e.target.value)}
              placeholder="Resolution notes..."
              rows={4}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 mb-4"
            />
            <div className="flex gap-2">
              <button
                onClick={() => setShowResolveModal(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleResolve}
                disabled={!resolutionNotes.trim()}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
              >
                Resolve
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TicketModal;
