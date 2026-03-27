// components/Settings.tsx
import React, { useState } from 'react';
import { 
  Bell, 
  Moon, 
  Eye, 
  Mail, 
  Shield, 
  Users,
  Palette,
  Zap,
  Save,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Lock,
  BarChart,
  Clock,
  Settings as SettingsIcon,
  User,
  Key,
  Sparkles
} from 'lucide-react';
import { UserRole } from '@/types';

interface SettingsProps {
  currentUser: {
    id: string;
    role: UserRole;
    full_name: string;
    email: string;
    department: string;
  };
}

const Settings: React.FC<SettingsProps> = ({ currentUser }) => {
  // Common settings for all users
  const [userSettings, setUserSettings] = useState({
    emailNotifications: true,
    desktopNotifications: true,
    darkMode: false,
    showResolvedTickets: true,
    autoRefreshDashboard: false,
    emailDigestFrequency: 'daily' as 'realtime' | 'daily' | 'weekly',
    compactView: false,
    showAvatars: true,
    highlightUrgent: true,
  });

  // Admin-only settings
  const [adminSettings, setAdminSettings] = useState({
    enableAuditLogging: true,
    allowTicketDeletion: false,
    autoAssignTickets: false,
    showAnalyticsToAll: false,
    enableMaintenanceMode: false,
  });

  // Officer-only settings
  const [officerSettings, setOfficerSettings] = useState({
    maxAssignedTickets: 8,
    receiveUrgentTickets: true,
    showInternalNotesByDefault: true,
    autoSetInProgress: true,
    notifyOnNewUnassigned: true,
    showSLAWarnings: true,
  });

  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [activeTab, setActiveTab] = useState<'general' | 'notifications' | 'appearance' | 'advanced'>('general');

  const isAdmin = currentUser.role === 'admin';
  const isOfficer = currentUser.role === 'officer' || currentUser.role === 'admin';

  const handleSaveSettings = async () => {
    setIsSaving(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 800));
      setHasUnsavedChanges(false);
      
      // Show success feedback
      const successEl = document.getElementById('save-success');
      if (successEl) {
        successEl.classList.remove('hidden');
        setTimeout(() => successEl.classList.add('hidden'), 3000);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSettings = () => {
    if (confirm('Reset all your settings to default values?')) {
      setUserSettings({
        emailNotifications: true,
        desktopNotifications: true,
        darkMode: false,
        showResolvedTickets: true,
        autoRefreshDashboard: false,
        emailDigestFrequency: 'daily',
        compactView: false,
        showAvatars: true,
        highlightUrgent: true,
      });
      
      if (isAdmin) {
        setAdminSettings({
          enableAuditLogging: true,
          allowTicketDeletion: false,
          autoAssignTickets: false,
          showAnalyticsToAll: false,
          enableMaintenanceMode: false,
        });
      }
      
      if (isOfficer) {
        setOfficerSettings({
          maxAssignedTickets: 8,
          receiveUrgentTickets: true,
          showInternalNotesByDefault: true,
          autoSetInProgress: true,
          notifyOnNewUnassigned: true,
          showSLAWarnings: true,
        });
      }
      
      setHasUnsavedChanges(true);
    }
  };

  // Settings sections with icons and colors
  const settingsSections = [
    { id: 'general', label: 'General', icon: SettingsIcon, color: 'blue' },
    { id: 'notifications', label: 'Notifications', icon: Bell, color: 'green' },
    { id: 'appearance', label: 'Appearance', icon: Palette, color: 'purple' },
    { id: 'advanced', label: 'Advanced', icon: Zap, color: 'amber' },
  ];

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: 'bg-blue-500 text-white',
      green: 'bg-green-500 text-white',
      purple: 'bg-purple-500 text-white',
      amber: 'bg-amber-500 text-white',
      red: 'bg-red-500 text-white',
    };
    return colorMap[color as keyof typeof colorMap] || 'bg-gray-500 text-white';
  };

  return (
    <div className="max-w-6xl mx-auto">
      {/* Header with gradient */}
      <div className="mb-6 sm:mb-8">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 rounded-2xl opacity-10"></div>
          <div className="relative p-4 sm:p-6 md:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Settings
                </h1>
                <p className="text-gray-600 mt-2 text-base sm:text-lg">
                  Customize your experience and preferences
                </p>
              </div>
              <div className="flex sm:hidden items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm w-full sm:w-auto">
                <div className={`p-2 rounded-lg ${getColorClasses('blue')}`}>
                  <User className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{currentUser.full_name}</p>
                  <p className="text-sm text-gray-500 capitalize">{currentUser.role}</p>
                </div>
              </div>
              <div className="hidden md:flex items-center gap-3 px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm">
                <div className={`p-2 rounded-lg ${getColorClasses('blue')}`}>
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">{currentUser.full_name}</p>
                  <p className="text-sm text-gray-500 capitalize">{currentUser.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Save success message */}
        <div
          id="save-success"
          className="hidden fixed top-4 right-4 z-50 animate-slide-down"
        >
          <div className="flex items-center gap-3 px-6 py-4 bg-green-50 border border-green-200 rounded-xl shadow-lg">
            <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0" />
            <div>
              <p className="font-medium text-green-900">Settings saved!</p>
              <p className="text-sm text-green-700">Your preferences have been updated</p>
            </div>
          </div>
        </div>

        {hasUnsavedChanges && (
          <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-amber-50 to-yellow-50 border border-amber-200 rounded-xl shadow-sm w-fit animate-pulse">
            <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
            <span className="text-amber-800 font-medium">You have unsaved changes</span>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-6 lg:gap-8">
        {/* Left sidebar - Settings navigation */}
        <div className="lg:w-64 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-sm sticky top-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <SettingsIcon className="w-5 h-5 text-gray-500" />
              Categories
            </h3>
            <nav className="space-y-2">
              {settingsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveTab(section.id as any)}
                  className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 rounded-xl transition-all duration-200 min-h-[48px] ${
                    activeTab === section.id
                      ? 'bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100 text-blue-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className={`p-2 rounded-lg ${getColorClasses(section.color)}`}>
                    <section.icon className="w-4 h-4" />
                  </div>
                  <span className="font-medium text-left">{section.label}</span>
                </button>
              ))}

              {/* Role-specific sections */}
              {isOfficer && (
                <button
                  onClick={() => setActiveTab('advanced')}
                  className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 rounded-xl transition-all duration-200 min-h-[48px] ${
                    activeTab === 'advanced'
                      ? 'bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-100 text-amber-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="p-2 rounded-lg bg-amber-500 text-white">
                    <Shield className="w-4 h-4" />
                  </div>
                  <span className="font-medium text-left">Officer Tools</span>
                </button>
              )}

              {isAdmin && (
                <button
                  onClick={() => setActiveTab('advanced')}
                  className={`w-full flex items-center gap-3 px-3 sm:px-4 py-3 rounded-xl transition-all duration-200 min-h-[48px] ${
                    activeTab === 'advanced'
                      ? 'bg-gradient-to-r from-red-50 to-pink-50 border border-red-100 text-red-700 shadow-sm'
                      : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  <div className="p-2 rounded-lg bg-red-500 text-white">
                    <Lock className="w-4 h-4" />
                  </div>
                  <span className="font-medium text-left">Admin Controls</span>
                </button>
              )}
            </nav>

            <div className="mt-6 sm:mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg">
                  <Sparkles className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">Quick Stats</p>
                  <p className="text-xs text-gray-500">Your role: {currentUser.role}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main content area */}
        <div className="flex-1">
          {/* Tab Content */}
          {activeTab === 'general' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl border border-blue-100 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl text-white shadow-md">
                    <SettingsIcon className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">General Settings</h2>
                    <p className="text-gray-600">Configure your basic preferences</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div className="space-y-4 sm:space-y-6">
                    <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <label className="flex items-center justify-between cursor-pointer group min-h-[48px]">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors flex-shrink-0">
                            <Eye className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900">Show Resolved Tickets</p>
                            <p className="text-sm text-gray-500">Display completed tickets in lists</p>
                          </div>
                        </div>
                        <div className="relative ml-3 flex-shrink-0">
                          <input
                            type="checkbox"
                            checked={userSettings.showResolvedTickets}
                            onChange={() => {
                              setUserSettings(prev => ({ ...prev, showResolvedTickets: !prev.showResolvedTickets }));
                              setHasUnsavedChanges(true);
                            }}
                            className="sr-only"
                          />
                          <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                            userSettings.showResolvedTickets ? 'bg-blue-500' : 'bg-gray-300'
                          }`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.showResolvedTickets ? 'translate-x-6' : ''
                          }`}></div>
                        </div>
                      </label>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <label className="flex items-center justify-between cursor-pointer group min-h-[48px]">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="p-2 bg-purple-50 rounded-lg text-purple-600 group-hover:bg-purple-100 transition-colors flex-shrink-0">
                            <Zap className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900">Compact View</p>
                            <p className="text-sm text-gray-500">Show more items per page</p>
                          </div>
                        </div>
                        <div className="relative ml-3 flex-shrink-0">
                          <input
                            type="checkbox"
                            checked={userSettings.compactView}
                            onChange={() => {
                              setUserSettings(prev => ({ ...prev, compactView: !prev.compactView }));
                              setHasUnsavedChanges(true);
                            }}
                            className="sr-only"
                          />
                          <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                            userSettings.compactView ? 'bg-purple-500' : 'bg-gray-300'
                          }`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.compactView ? 'translate-x-6' : ''
                          }`}></div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="space-y-4 sm:space-y-6">
                    <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <label className="flex items-center justify-between cursor-pointer group min-h-[48px]">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="p-2 bg-green-50 rounded-lg text-green-600 group-hover:bg-green-100 transition-colors flex-shrink-0">
                            <Users className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900">Show Avatars</p>
                            <p className="text-sm text-gray-500">Display user profile pictures</p>
                          </div>
                        </div>
                        <div className="relative ml-3 flex-shrink-0">
                          <input
                            type="checkbox"
                            checked={userSettings.showAvatars}
                            onChange={() => {
                              setUserSettings(prev => ({ ...prev, showAvatars: !prev.showAvatars }));
                              setHasUnsavedChanges(true);
                            }}
                            className="sr-only"
                          />
                          <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                            userSettings.showAvatars ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.showAvatars ? 'translate-x-6' : ''
                          }`}></div>
                        </div>
                      </label>
                    </div>

                    <div className="bg-white p-4 sm:p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <label className="flex items-center justify-between cursor-pointer group min-h-[48px]">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                          <div className="p-2 bg-red-50 rounded-lg text-red-600 group-hover:bg-red-100 transition-colors flex-shrink-0">
                            <AlertCircle className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-gray-900">Highlight Urgent</p>
                            <p className="text-sm text-gray-500">Color-code urgent tickets</p>
                          </div>
                        </div>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={userSettings.highlightUrgent}
                            onChange={() => {
                              setUserSettings(prev => ({ ...prev, highlightUrgent: !prev.highlightUrgent }));
                              setHasUnsavedChanges(true);
                            }}
                            className="sr-only"
                          />
                          <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                            userSettings.highlightUrgent ? 'bg-red-500' : 'bg-gray-300'
                          }`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.highlightUrgent ? 'translate-x-6' : ''
                          }`}></div>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-white to-green-50 rounded-2xl border border-green-100 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl text-white shadow-md">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Notification Preferences</h2>
                    <p className="text-gray-600">Choose how you want to be notified</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <label className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-blue-50 rounded-lg text-blue-600 group-hover:bg-blue-100 transition-colors">
                            <Mail className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Email Notifications</p>
                            <p className="text-sm text-gray-500">Receive updates via email</p>
                          </div>
                        </div>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={userSettings.emailNotifications}
                            onChange={() => {
                              setUserSettings(prev => ({ ...prev, emailNotifications: !prev.emailNotifications }));
                              setHasUnsavedChanges(true);
                            }}
                            className="sr-only"
                          />
                          <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                            userSettings.emailNotifications ? 'bg-blue-500' : 'bg-gray-300'
                          }`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.emailNotifications ? 'translate-x-6' : ''
                          }`}></div>
                        </div>
                      </label>
                    </div>

                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                      <label className="flex items-center justify-between cursor-pointer group">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-green-50 rounded-lg text-green-600 group-hover:bg-green-100 transition-colors">
                            <Bell className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Desktop Notifications</p>
                            <p className="text-sm text-gray-500">Browser notifications</p>
                          </div>
                        </div>
                        <div className="relative">
                          <input
                            type="checkbox"
                            checked={userSettings.desktopNotifications}
                            onChange={() => {
                              setUserSettings(prev => ({ ...prev, desktopNotifications: !prev.desktopNotifications }));
                              setHasUnsavedChanges(true);
                            }}
                            className="sr-only"
                          />
                          <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                            userSettings.desktopNotifications ? 'bg-green-500' : 'bg-gray-300'
                          }`}></div>
                          <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.desktopNotifications ? 'translate-x-6' : ''
                          }`}></div>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                    <label className="block mb-3">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 rounded-lg text-purple-600">
                          <Clock className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">Email Digest Frequency</p>
                          <p className="text-sm text-gray-500">How often to receive summaries</p>
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        {(['realtime', 'daily', 'weekly'] as const).map((freq) => (
                          <button
                            key={freq}
                            onClick={() => {
                              setUserSettings(prev => ({ ...prev, emailDigestFrequency: freq }));
                              setHasUnsavedChanges(true);
                            }}
                            className={`flex-1 px-4 py-3 rounded-lg border transition-all duration-200 ${
                              userSettings.emailDigestFrequency === freq
                                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white border-transparent shadow-md'
                                : 'bg-white text-gray-600 border-gray-300 hover:border-purple-300 hover:bg-purple-50'
                            }`}
                          >
                            <span className="font-medium capitalize">{freq}</span>
                          </button>
                        ))}
                      </div>
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-white to-purple-50 rounded-2xl border border-purple-100 p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl text-white shadow-md">
                    <Palette className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Appearance</h2>
                    <p className="text-gray-600">Customize the look and feel</p>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div 
                      onClick={() => {
                        setUserSettings(prev => ({ ...prev, darkMode: !prev.darkMode }));
                        setHasUnsavedChanges(true);
                      }}
                      className={`cursor-pointer p-5 rounded-xl border transition-all duration-200 ${
                        userSettings.darkMode
                          ? 'bg-gradient-to-br from-gray-900 to-gray-800 border-gray-700 text-white shadow-lg transform scale-[1.02]'
                          : 'bg-white border-gray-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            userSettings.darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
                          }`}>
                            <Moon className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium">Dark Mode</p>
                            <p className={`text-sm ${userSettings.darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                              Switch to dark theme
                            </p>
                          </div>
                        </div>
                        <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                          userSettings.darkMode ? 'bg-blue-500' : 'bg-gray-300'
                        }`}>
                          <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.darkMode ? 'translate-x-6' : 'translate-x-0.5'
                          }`}></div>
                        </div>
                      </div>
                      <div className={`text-sm p-3 rounded-lg ${
                        userSettings.darkMode ? 'bg-gray-800' : 'bg-gray-50'
                      }`}>
                        {userSettings.darkMode 
                          ? 'Dark mode is active. Perfect for low-light environments.'
                          : 'Light mode is active. Great for well-lit offices.'
                        }
                      </div>
                    </div>

                    <div 
                      onClick={() => {
                        setUserSettings(prev => ({ ...prev, autoRefreshDashboard: !prev.autoRefreshDashboard }));
                        setHasUnsavedChanges(true);
                      }}
                      className={`cursor-pointer p-5 rounded-xl border transition-all duration-200 ${
                        userSettings.autoRefreshDashboard
                          ? 'bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200 shadow-md'
                          : 'bg-white border-gray-200 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            userSettings.autoRefreshDashboard ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                          }`}>
                            <RefreshCw className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Auto-refresh</p>
                            <p className="text-sm text-gray-500">Refresh dashboard automatically</p>
                          </div>
                        </div>
                        <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                          userSettings.autoRefreshDashboard ? 'bg-blue-500' : 'bg-gray-300'
                        }`}>
                          <div className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                            userSettings.autoRefreshDashboard ? 'translate-x-6' : 'translate-x-0.5'
                          }`}></div>
                        </div>
                      </div>
                      <div className={`text-sm p-3 rounded-lg ${
                        userSettings.autoRefreshDashboard ? 'bg-blue-50' : 'bg-gray-50'
                      }`}>
                        Dashboard refreshes every 5 minutes when enabled
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'advanced' && (
            <div className="space-y-6">
              {/* Officer Settings */}
              {isOfficer && (
                <div className="bg-gradient-to-br from-white to-amber-50 rounded-2xl border border-amber-100 p-8 shadow-sm">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-r from-amber-500 to-orange-500 rounded-xl text-white shadow-md">
                      <Shield className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Officer Tools</h2>
                      <p className="text-gray-600">Configure your support workflow</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
                      <div className="mb-4">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 bg-amber-50 rounded-lg text-amber-600">
                            <BarChart className="w-5 h-5" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">Maximum Assigned Tickets</p>
                            <p className="text-sm text-gray-500">Set your workload limit</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <span className="text-sm text-gray-500">Fewer</span>
                          <div className="flex-1 mx-4">
                            <input
                              type="range"
                              min="1"
                              max="15"
                              value={officerSettings.maxAssignedTickets}
                              onChange={(e) => {
                                setOfficerSettings(prev => ({ ...prev, maxAssignedTickets: parseInt(e.target.value) }));
                                setHasUnsavedChanges(true);
                              }}
                              className="w-full h-2 bg-gradient-to-r from-amber-200 to-amber-400 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-amber-600 [&::-webkit-slider-thumb]:shadow-lg"
                            />
                          </div>
                          <span className="text-sm text-gray-500">More</span>
                        </div>
                        <div className="text-center mt-2">
                          <span className="text-2xl font-bold text-amber-600">
                            {officerSettings.maxAssignedTickets}
                          </span>
                          <span className="text-gray-500 ml-1">tickets maximum</span>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { id: 'receiveUrgentTickets', label: 'Urgent Tickets', icon: AlertCircle, color: 'red' },
                        { id: 'showInternalNotesByDefault', label: 'Show Internal Notes', icon: Eye, color: 'blue' },
                        { id: 'autoSetInProgress', label: 'Auto In Progress', icon: Zap, color: 'green' },
                        { id: 'showSLAWarnings', label: 'SLA Warnings', icon: Clock, color: 'purple' },
                      ].map((setting) => (
                        <div key={setting.id} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                          <label className="flex items-center justify-between cursor-pointer">
                            <div className="flex items-center gap-3">
                              <div className={`p-2 rounded-lg bg-${setting.color}-50 text-${setting.color}-600`}>
                                <setting.icon className="w-4 h-4" />
                              </div>
                              <span className="font-medium text-gray-900">{setting.label}</span>
                            </div>
                            <div className="relative">
                              <input
                                type="checkbox"
                                checked={officerSettings[setting.id as keyof typeof officerSettings] as boolean}
                                onChange={() => {
                                  setOfficerSettings(prev => ({ 
                                    ...prev, 
                                    [setting.id]: !prev[setting.id as keyof typeof officerSettings] 
                                  }));
                                  setHasUnsavedChanges(true);
                                }}
                                className="sr-only"
                              />
                              <div className={`w-10 h-5 rounded-full transition-colors duration-200 ${
                                officerSettings[setting.id as keyof typeof officerSettings] ? `bg-${setting.color}-500` : 'bg-gray-300'
                              }`}></div>
                              <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform duration-200 transform ${
                                officerSettings[setting.id as keyof typeof officerSettings] ? 'translate-x-5' : ''
                              }`}></div>
                            </div>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Admin Settings */}
              {isAdmin && (
                <div className="bg-gradient-to-br from-white to-red-50 rounded-2xl border border-red-100 p-8 shadow-sm mt-6">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="p-3 bg-gradient-to-r from-red-500 to-pink-500 rounded-xl text-white shadow-md">
                      <Lock className="w-6 h-6" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-gray-900">Administrator Controls</h2>
                      <p className="text-gray-600">System-wide configuration and security</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      { 
                        id: 'enableAuditLogging', 
                        label: 'Audit Logging', 
                        description: 'Log all system activities',
                        icon: Key,
                        color: 'gray'
                      },
                      { 
                        id: 'allowTicketDeletion', 
                        label: 'Allow Ticket Deletion', 
                        description: 'Enable ticket deletion (caution)',
                        icon: AlertCircle,
                        color: 'red'
                      },
                      { 
                        id: 'autoAssignTickets', 
                        label: 'Auto-assign Tickets', 
                        description: 'Distribute tickets automatically',
                        icon: Users,
                        color: 'blue'
                      },
                      { 
                        id: 'showAnalyticsToAll', 
                        label: 'Share Analytics', 
                        description: 'Show analytics to all users',
                        icon: BarChart,
                        color: 'green'
                      },
                      { 
                        id: 'enableMaintenanceMode', 
                        label: 'Maintenance Mode', 
                        description: 'Take system offline temporarily',
                        icon: SettingsIcon,
                        color: 'orange'
                      },
                    ].map((setting) => (
                      <div key={setting.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className={`p-2 rounded-lg ${
                              setting.color === 'gray' ? 'bg-gray-100 text-gray-600' :
                              setting.color === 'red' ? 'bg-red-50 text-red-600' :
                              setting.color === 'blue' ? 'bg-blue-50 text-blue-600' :
                              setting.color === 'green' ? 'bg-green-50 text-green-600' :
                              'bg-orange-50 text-orange-600'
                            }`}>
                              <setting.icon className="w-5 h-5" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{setting.label}</p>
                              <p className="text-sm text-gray-500 mt-1">{setting.description}</p>
                            </div>
                          </div>
                          <label className="cursor-pointer">
                            <input
                              type="checkbox"
                              checked={adminSettings[setting.id as keyof typeof adminSettings] as boolean}
                              onChange={() => {
                                setAdminSettings(prev => ({ 
                                  ...prev, 
                                  [setting.id]: !prev[setting.id as keyof typeof adminSettings] 
                                }));
                                setHasUnsavedChanges(true);
                              }}
                              className="sr-only"
                            />
                            <div className={`w-12 h-6 rounded-full transition-colors duration-200 ${
                              adminSettings[setting.id as keyof typeof adminSettings] 
                                ? `bg-${setting.color === 'orange' ? 'amber' : setting.color}-500` 
                                : 'bg-gray-300'
                            }`}></div>
                            <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full transition-transform duration-200 transform ${
                              adminSettings[setting.id as keyof typeof adminSettings] ? 'translate-x-6' : ''
                            }`}></div>
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Save/Reset Buttons */}
          <div className="mt-6 sm:mt-8 p-4 sm:p-6 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
              <button
                onClick={handleSaveSettings}
                disabled={isSaving || !hasUnsavedChanges}
                className={`flex-1 px-4 sm:px-6 py-3 sm:py-4 rounded-xl font-medium transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 shadow-sm min-h-[48px] ${
                  hasUnsavedChanges && !isSaving
                    ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                    : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isSaving ? (
                  <>
                    <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />
                    <span className="text-base sm:text-lg">Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 sm:w-5 sm:h-5" />
                    <span className="text-base sm:text-lg">Save Changes</span>
                  </>
                )}
              </button>
              
              <button
                onClick={handleResetSettings}
                className="flex-1 px-4 sm:px-6 py-3 sm:py-4 bg-white border border-gray-300 hover:border-gray-400 text-gray-700 font-medium rounded-xl transition-all duration-200 hover:shadow-md flex items-center justify-center gap-2 sm:gap-3 min-h-[48px]"
              >
                <RefreshCw className="w-4 h-4 sm:w-5 sm:h-5" />
                <span className="text-base sm:text-lg">Reset to Default</span>
              </button>
            </div>
            
            <div className="mt-3 sm:mt-4 flex items-start gap-3 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
              <p>
                Changes are saved to your account and will apply immediately to your session.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;