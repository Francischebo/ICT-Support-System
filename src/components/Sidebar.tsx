import React from 'react';
import { UserRole } from '@/types';
import {
  LayoutDashboard,
  Ticket,
  PlusCircle,
  Users,
  BookOpen,
  BarChart3,
  Settings,
  HelpCircle,
  X,
  AlertTriangle,
  CheckCircle,
  Clock,
} from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  currentRole: UserRole;
  activeView: string;
  onViewChange: (view: string) => void;
  ticketCounts: {
    open: number;
    assigned: number;
    escalated: number;
  };
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  currentRole,
  activeView,
  onViewChange,
  ticketCounts,
}) => {
  const menuItems = {
    staff: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'new-ticket', label: 'Submit Ticket', icon: PlusCircle },
      { id: 'my-tickets', label: 'My Tickets', icon: Ticket },
      { id: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
    ],
    officer: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'ticket-queue', label: 'Ticket Queue', icon: Ticket, badge: ticketCounts.open },
      { id: 'my-assignments', label: 'My Assignments', icon: Clock, badge: ticketCounts.assigned },
      { id: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
    ],
    admin: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { id: 'all-tickets', label: 'All Tickets', icon: Ticket },
      { id: 'escalations', label: 'Escalations', icon: AlertTriangle, badge: ticketCounts.escalated },
      { id: 'analytics', label: 'Analytics', icon: BarChart3 },
      { id: 'users', label: 'User Management', icon: Users },
      { id: 'knowledge-base', label: 'Knowledge Base', icon: BookOpen },
      { id: 'settings', label: 'Settings', icon: Settings },
    ],
  };

  const items = menuItems[currentRole];

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-80 sm:w-64 bg-green-900 text-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile close button */}
        <div className="lg:hidden flex justify-end p-4">
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-green-800 transition-colors text-green-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Logo */}
        <div className="flex items-center gap-3 px-6 py-5 border-b border-green-800/60 shadow-sm bg-green-900">
          <div className="w-10 h-10 bg-gradient-to-br from-white to-green-100 rounded-lg flex items-center justify-center shadow-md">
            <span className="text-green-800 font-bold text-lg">K</span>
          </div>
          <div>
            <h1 className="font-bold text-white tracking-wide">ICT Support</h1>
            <p className="text-xs text-green-200">Petroleum Kenya</p>
          </div>
        </div>

        {/* Scrollable Navigation Area */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => {
                  onViewChange(item.id);
                  onClose();
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all ${
                  isActive
                    ? 'bg-green-700 text-white font-semibold shadow-inner'
                    : 'bg-transparent text-green-50 hover:bg-green-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 text-xs font-bold rounded-full ${
                    isActive ? 'bg-white text-green-600' : 'bg-red-500 text-white'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Quick Stats - Bottom-aligned by flex */}
        <div className="p-4 border-t border-green-800 bg-green-900">
          <div className="bg-green-800/40 rounded-lg p-4 border border-green-700/50">
            <h3 className="text-sm font-medium text-green-200 mb-3">Quick Stats</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full shadow-[0_0_6px_rgba(250,204,21,0.6)]" />
                  <span className="text-green-50">Open</span>
                </div>
                <span className="text-white font-medium">{ticketCounts.open}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-blue-400 rounded-full shadow-[0_0_6px_rgba(96,165,250,0.6)]" />
                  <span className="text-green-50">Assigned</span>
                </div>
                <span className="text-white font-medium">{ticketCounts.assigned}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-red-400 rounded-full shadow-[0_0_6px_rgba(248,113,113,0.6)]" />
                  <span className="text-green-50">Escalated</span>
                </div>
                <span className="text-white font-medium">{ticketCounts.escalated}</span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
