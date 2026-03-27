import React from 'react';
import { User } from '@/types';
import { Bell, Menu, ChevronDown, LogOut, Settings, User as UserIcon, Key } from 'lucide-react';

interface HeaderProps {
  currentUser: User;
  onLogout: () => void;
  onToggleSidebar: () => void;
  notifications: number;
  onNotificationClick: () => void;
  onNavigate: (view: string) => void;
}

const Header: React.FC<HeaderProps> = ({
  currentUser,
  onLogout,
  onToggleSidebar,
  notifications,
  onNotificationClick,
  onNavigate,
}) => {
  const [showUserMenu, setShowUserMenu] = React.useState(false);

  const roleLabels: Record<string, string> = {
    staff: 'Staff Member',
    officer: 'ICT Officer',
    admin: 'System Admin',
  };

  const roleColors: Record<string, string> = {
    staff: 'bg-blue-100 text-blue-800',
    officer: 'bg-green-100 text-green-800',
    admin: 'bg-purple-100 text-purple-800',
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="flex items-center justify-between px-4 lg:px-6 h-16">
        {/* Left section */}
        <div className="flex items-center gap-4">
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-600 to-green-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">K</span>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-bold text-gray-900">ICT Support Portal</h1>
              <p className="text-xs text-gray-500">State Department for Petroleum</p>
            </div>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Role Badge */}
          <span className={`hidden sm:inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium ${roleColors[currentUser.role]}`}>
            {roleLabels[currentUser.role]}
          </span>

          {/* Notifications */}
          <button
            onClick={onNotificationClick}
            className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Bell className="w-5 h-5 text-gray-600" />
            {notifications > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs font-bold rounded-full flex items-center justify-center">
                {notifications > 9 ? '9+' : notifications}
              </span>
            )}
          </button>

          {/* User Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 bg-gradient-to-br from-gray-600 to-gray-700 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {currentUser.full_name.split(' ').map(n => n[0]).join('')}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-gray-500 hidden sm:block" />
            </button>

            {showUserMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowUserMenu(false)} aria-hidden="true" />
                <div className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-2rem)] bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-20">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{currentUser.full_name}</p>
                    <p className="text-sm text-gray-500">{currentUser.email}</p>
                    <p className="text-xs text-gray-400 mt-1">{currentUser.department}</p>
                    <span className={`inline-flex items-center mt-2 px-2 py-0.5 rounded-full text-xs font-medium ${roleColors[currentUser.role]}`}>
                      {roleLabels[currentUser.role]}
                    </span>
                  </div>
                  <div className="py-1">
                    <button onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('profile');
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <UserIcon className="w-4 h-4" />
                      My Profile
                    </button>
                    <button onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('change-password');
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <Key className="w-4 h-4" />
                      Change Password
                    </button>
                    <button onClick={() => {
                      setShowUserMenu(false);
                      onNavigate('settings');
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2">
                      <Settings className="w-4 h-4" />
                      Settings
                    </button>
                  </div>
                  <div className="border-t border-gray-100 py-1">
                    <button 
                      onClick={() => {
                        setShowUserMenu(false);
                        onLogout();
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
