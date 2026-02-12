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
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 h-screen w-64 bg-gray-900 text-white z-50 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Mobile close button */}
        <div className="lg:hidden flex justify-end p-4">
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Logo */}
        <div className="hidden lg:flex items-center gap-3 px-6 py-5 border-b border-gray-800">
          <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">K</span>
          </div>
          <div>
            <h1 className="font-bold text-white">ICT Support</h1>
            <p className="text-xs text-gray-400">Petroleum Kenya</p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="px-3 py-4 space-y-1">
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
                    ? 'bg-green-600 text-white'
                    : 'text-gray-300 hover:bg-gray-800 hover:text-white'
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
        </nav>

        {/* Quick Stats */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-800">
          <div className="bg-gray-800 rounded-lg p-4">
            <h3 className="text-sm font-medium text-gray-400 mb-3">Quick Stats</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  <span className="text-gray-300">Open</span>
                </div>
                <span className="text-white font-medium">{ticketCounts.open}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-blue-500 rounded-full" />
                  <span className="text-gray-300">Assigned</span>
                </div>
                <span className="text-white font-medium">{ticketCounts.assigned}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  <span className="text-gray-300">Escalated</span>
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
