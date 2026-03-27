import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { User, Ticket, TicketNote, KnowledgeBaseArticle, TicketStats, UserRole, TicketStatus } from '@/types';
import Header from './Header';
import Sidebar from './Sidebar';
import Dashboard from './Dashboard';
import NewTicketForm from './NewTicketForm';
import TicketList from './TicketList';
import TicketModal from './TicketModal';
import KnowledgeBase from './KnowledgeBase';
import Analytics from './Analytics';
import UserManagement from './UserManagement';
import NotificationPanel from './NotificationPanel';
import LoginPage from './LoginPage';
import { Loader2 } from 'lucide-react';
import Profile from './Profile';
import ChangePassword from './ChangePassword';
import Settings from './Settings';
const sampleNotifications = [
  {
    id: '1',
    type: 'new_ticket' as const,
    title: 'New Ticket Submitted',
    message: 'Grace Muthoni submitted a new ticket about VPN connection issues.',
    ticketNumber: 'TKT-2026-0008',
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(),
    read: false,
  },
  {
    id: '2',
    type: 'escalation' as const,
    title: 'Ticket Escalated',
    message: 'Ticket TKT-2026-0006 has been escalated due to slow internet affecting multiple users.',
    ticketNumber: 'TKT-2026-0006',
    timestamp: new Date(Date.now() - 60 * 60000).toISOString(),
    read: false,
  },
  {
    id: '3',
    type: 'sla_warning' as const,
    title: 'SLA Warning',
    message: 'Ticket TKT-2026-0001 is approaching its SLA deadline.',
    ticketNumber: 'TKT-2026-0001',
    timestamp: new Date(Date.now() - 2 * 60 * 60000).toISOString(),
    read: true,
  },
  {
    id: '4',
    type: 'resolution' as const,
    title: 'Ticket Resolved',
    message: 'Ticket TKT-2026-0007 has been resolved by David Kiprop.',
    ticketNumber: 'TKT-2026-0007',
    timestamp: new Date(Date.now() - 24 * 60 * 60000).toISOString(),
    read: true,
  },
];

const AppLayout: React.FC = () => {
  const { user: authUser, isAuthenticated, isLoading: authLoading, logout } = useAuth();
  
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [articles, setArticles] = useState<KnowledgeBaseArticle[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [ticketNotes, setTicketNotes] = useState<TicketNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState(sampleNotifications);

  // Current user from auth context
  const currentUser: User | null = authUser ? {
    id: authUser.id,
    email: authUser.email,
    full_name: authUser.full_name,
    department: authUser.department,
    location: authUser.location,
    phone: authUser.phone,
    role: authUser.role as UserRole,
    is_active: authUser.is_active,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  } : null;

  // Fetch data from Supabase
  const fetchData = useCallback(async () => {
    if (!isAuthenticated) return;
    
    setIsLoading(true);
    try {
      // Fetch tickets
      const { data: ticketsData } = await supabase
        .from('tickets')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (ticketsData) setTickets(ticketsData);

      // Fetch users
      const { data: usersData } = await supabase
        .from('users')
        .select('*')
        .order('full_name');
      
      if (usersData) setUsers(usersData);

      // Fetch knowledge base articles
      const { data: articlesData } = await supabase
        .from('knowledge_base')
        .select('*')
        .eq('is_published', true)
        .order('view_count', { ascending: false });
      
      if (articlesData) setArticles(articlesData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      fetchData();
    }
  }, [fetchData, isAuthenticated]);

  // Realtime subscriptions: refresh data on DB changes to keep UI accurate
  useEffect(() => {
    if (!isAuthenticated) return;

    // Subscribe to tickets and users changes; call fetchData to reconcile state
    const ticketsChannel = supabase
      .channel('public:tickets')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tickets' }, () => {
        fetchData();
      })
      .subscribe();

    const usersChannel = supabase
      .channel('public:users')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
        fetchData();
      })
      .subscribe();

    return () => {
      try {
        supabase.removeChannel(ticketsChannel);
        supabase.removeChannel(usersChannel);
      } catch (err) {
        // best-effort cleanup
        console.warn('Error removing Supabase channels', err);
      }
    };
  }, [isAuthenticated, fetchData]);

  // Fetch ticket notes when a ticket is selected
  const fetchTicketNotes = async (ticketId: string) => {
    const { data } = await supabase
      .from('ticket_notes')
      .select('*')
      .eq('ticket_id', ticketId)
      .order('created_at', { ascending: true });
    
    if (data) setTicketNotes(data);
  };

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-green-600 animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated || !currentUser) {
    return <LoginPage />;
  }

  // Calculate ticket stats
  const ticketStats: TicketStats = {
    total: tickets.length,
    open: tickets.filter((t) => t.status === 'open').length,
    assigned: tickets.filter((t) => t.status === 'assigned').length,
    in_progress: tickets.filter((t) => t.status === 'in_progress').length,
    pending_info: tickets.filter((t) => t.status === 'pending_info').length,
    escalated: tickets.filter((t) => t.status === 'escalated').length,
    resolved: tickets.filter((t) => t.status === 'resolved').length,
    closed: tickets.filter((t) => t.status === 'closed').length,
  };

  // Get tickets based on view and role
  const getFilteredTickets = () => {
    switch (activeView) {
      case 'my-tickets':
        return tickets.filter((t) => t.requester_id === currentUser.id);
      case 'ticket-queue':
        return tickets.filter((t) => t.status === 'open' || !t.assigned_to);
      case 'my-assignments':
        return tickets.filter((t) => t.assigned_to === currentUser.id);
      case 'escalations':
        return tickets.filter((t) => t.status === 'escalated');
      default:
        return tickets;
    }
  };

  // Handle ticket submission
  const handleSubmitTicket = async (ticketData: any) => {
    const ticketNumber = `TKT-${new Date().getFullYear()}-${String(tickets.length + 1).padStart(4, '0')}`;
    
    const newTicket = {
      ticket_number: ticketNumber,
      ...ticketData,
      requester_id: currentUser.id,
      status: 'open',
      sla_deadline: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(), // 8 hours from now
    };

    const { data, error } = await supabase
      .from('tickets')
      .insert([newTicket])
      .select()
      .single();

    if (data && !error) {
      setTickets([data, ...tickets]);
    }
  };

  // Handle ticket click
  const handleTicketClick = async (ticket: Ticket) => {
    setSelectedTicket(ticket);
    await fetchTicketNotes(ticket.id);
  };

  // Handle adding a note
  const handleAddNote = async (content: string, isInternal: boolean) => {
    if (!selectedTicket) return;

    const newNote = {
      ticket_id: selectedTicket.id,
      user_id: currentUser.id,
      user_name: currentUser.full_name,
      user_role: currentUser.role,
      note_type: 'comment',
      content,
      is_internal: isInternal,
    };

    const { data, error } = await supabase
      .from('ticket_notes')
      .insert([newNote])
      .select()
      .single();

    if (data && !error) {
      setTicketNotes([...ticketNotes, data]);
    }
  };

  // Handle ticket assignment
  const handleAssign = async (officerId: string) => {
    if (!selectedTicket) return;

    const officer = users.find((u) => u.id === officerId);
    if (!officer) return;

    const { error } = await supabase
      .from('tickets')
      .update({
        assigned_to: officerId,
        assigned_to_name: officer.full_name,
        status: 'assigned',
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedTicket.id);

    if (!error) {
      const updatedTicket = {
        ...selectedTicket,
        assigned_to: officerId,
        assigned_to_name: officer.full_name,
        status: 'assigned' as TicketStatus,
      };
      setSelectedTicket(updatedTicket);
      setTickets(tickets.map((t) => (t.id === selectedTicket.id ? updatedTicket : t)));

      // Add assignment note
      await supabase.from('ticket_notes').insert([{
        ticket_id: selectedTicket.id,
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        user_role: currentUser.role,
        note_type: 'assignment',
        content: `Ticket assigned to ${officer.full_name}`,
        is_internal: false,
      }]);
    }
  };

  // Handle status update
  const handleUpdateStatus = async (status: TicketStatus) => {
    if (!selectedTicket) return;

    const { error } = await supabase
      .from('tickets')
      .update({
        status,
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedTicket.id);

    if (!error) {
      const updatedTicket = { ...selectedTicket, status };
      setSelectedTicket(updatedTicket);
      setTickets(tickets.map((t) => (t.id === selectedTicket.id ? updatedTicket : t)));

      // Add status change note
      await supabase.from('ticket_notes').insert([{
        ticket_id: selectedTicket.id,
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        user_role: currentUser.role,
        note_type: 'status_change',
        content: `Status changed to ${status.replace('_', ' ')}`,
        is_internal: false,
      }]);
    }
  };

  // Handle escalation
  const handleEscalate = async (reason: string) => {
    if (!selectedTicket) return;

    const admin = users.find((u) => u.role === 'admin');

    const { error } = await supabase
      .from('tickets')
      .update({
        status: 'escalated',
        escalated_to: admin?.id,
        escalated_to_name: admin?.full_name,
        escalation_reason: reason,
        escalated_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedTicket.id);

    if (!error) {
      const updatedTicket = {
        ...selectedTicket,
        status: 'escalated' as TicketStatus,
        escalated_to: admin?.id,
        escalated_to_name: admin?.full_name,
        escalation_reason: reason,
        escalated_at: new Date().toISOString(),
      };
      setSelectedTicket(updatedTicket);
      setTickets(tickets.map((t) => (t.id === selectedTicket.id ? updatedTicket : t)));

      // Add escalation note
      await supabase.from('ticket_notes').insert([{
        ticket_id: selectedTicket.id,
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        user_role: currentUser.role,
        note_type: 'escalation',
        content: `Escalated to System Admin: ${reason}`,
        is_internal: false,
      }]);
    }
  };

  // Handle resolution
  const handleResolve = async (resolution: string) => {
    if (!selectedTicket) return;

    const { error } = await supabase
      .from('tickets')
      .update({
        status: 'resolved',
        resolution_notes: resolution,
        resolved_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('id', selectedTicket.id);

    if (!error) {
      const updatedTicket = {
        ...selectedTicket,
        status: 'resolved' as TicketStatus,
        resolution_notes: resolution,
        resolved_at: new Date().toISOString(),
      };
      setSelectedTicket(updatedTicket);
      setTickets(tickets.map((t) => (t.id === selectedTicket.id ? updatedTicket : t)));

      // Add resolution note
      await supabase.from('ticket_notes').insert([{
        ticket_id: selectedTicket.id,
        user_id: currentUser.id,
        user_name: currentUser.full_name,
        user_role: currentUser.role,
        note_type: 'resolution',
        content: resolution,
        is_internal: false,
      }]);
    }
  };

  // Handle user management
  const handleAddUser = async (userData: Omit<User, 'id' | 'created_at' | 'updated_at'>): Promise<{success: boolean, error?: string}> => {
    const { data, error } = await supabase
      .from('users')
      .insert([userData])
      .select()
      .single();

    if (error) {
      return { success: false, error: error.message };
    }

    if (data) {
      setUsers([...users, data]);
      return { success: true };
    }
    
    return { success: false, error: 'Failed to add user.' };
  };

  const handleUpdateUser = async (id: string, updates: Partial<User>): Promise<{success: boolean, error?: string}> => {
    const { error } = await supabase
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) {
      return { success: false, error: error.message };
    }

    setUsers(users.map((u) => (u.id === id ? { ...u, ...updates } : u)));
    return { success: true };
  };

  const handleDeleteUser = async (id: string): Promise<{success: boolean, error?: string}> => {
    const { error } = await supabase.from('users').delete().eq('id', id);
    
    if (error) {
      return { success: false, error: error.message };
    }
    
    setUsers(users.filter((u) => u.id !== id));
    return { success: true };
  };

  // Handle notification actions
  const handleMarkAsRead = (id: string) => {
    setNotifications(notifications.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const handleMarkAllAsRead = () => {
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
  };

  const unreadNotifications = notifications.filter((n) => !n.read).length;

  // Get officers for assignment
  const officers = users.filter((u) => u.role === 'officer' || u.role === 'admin');

  // Handle logout
  const handleLogout = async () => {
    await logout();
  };

  // Render current view
  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return (
          <Dashboard
            stats={ticketStats}
            recentTickets={tickets.slice(0, 6)}
            userRole={currentUser.role}
            onTicketClick={handleTicketClick}
            onViewChange={setActiveView}
          />
        );

      case 'profile':
        return <Profile user={currentUser} />;

      case 'change-password':
        return <ChangePassword />;

      case 'settings':

      return (
        <Settings
        currentUser={currentUser}
        systemStats={{
          totalTickets: tickets.length,
          activeUsers: users.filter(u => u.is_active).length,
        avgResolutionTime: 1.5, 
      }}
    />

      );
        
        case 'new-ticket':
        return (
          <NewTicketForm
            onSubmit={handleSubmitTicket}
            defaultValues={{
              requester_name: currentUser.full_name,
              requester_email: currentUser.email,
              requester_department: currentUser.department,
              requester_location: currentUser.location || '',
              requester_phone: currentUser.phone || '',
            }}
          />
        );

      case 'my-tickets':
        return (
          <TicketList
            tickets={getFilteredTickets()}
            title="My Tickets"
            subtitle="Track the status of your support requests"
            onTicketClick={handleTicketClick}
            showAssignee={true}
            showRequester={false}
            onRefresh={fetchData}
            isLoading={isLoading}
          />
        );

      case 'ticket-queue':
        return (
          <TicketList
            tickets={getFilteredTickets()}
            title="Ticket Queue"
            subtitle="Unassigned tickets waiting for attention"
            onTicketClick={handleTicketClick}
            onRefresh={fetchData}
            isLoading={isLoading}
          />
        );

      case 'my-assignments':
        return (
          <TicketList
            tickets={getFilteredTickets()}
            title="My Assignments"
            subtitle="Tickets assigned to you"
            onTicketClick={handleTicketClick}
            showAssignee={false}
            onRefresh={fetchData}
            isLoading={isLoading}
          />
        );

      case 'all-tickets':
        return (
          <TicketList
            tickets={tickets}
            title="All Tickets"
            subtitle="Complete view of all support tickets"
            onTicketClick={handleTicketClick}
            onRefresh={fetchData}
            isLoading={isLoading}
          />
        );

      case 'escalations':
        return (
          <TicketList
            tickets={getFilteredTickets()}
            title="Escalated Tickets"
            subtitle="Tickets requiring admin attention"
            onTicketClick={handleTicketClick}
            onRefresh={fetchData}
            isLoading={isLoading}
          />
        );

      case 'knowledge-base':
        return <KnowledgeBase 
        articles={articles}
        currentUserRole={currentUser.role}
        currentUserId={currentUser.id}
        onArticleAdded={(newArticle) => {

          setArticles([newArticle, ...articles]);

          console.log('New article added:', newArticle);
        }}
        />;

      case 'analytics':
        return <Analytics tickets={tickets} officers={officers} />;

      case 'users':
        return (
          <UserManagement
            users={users}
            onAddUser={handleAddUser}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
        );

      case 'settings':
        return (
          <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">System Settings</h2>
            <p className="text-gray-500">Settings panel coming soon...</p>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        currentRole={currentUser.role}
        activeView={activeView}
        onViewChange={setActiveView}
        ticketCounts={{
          open: ticketStats.open,
          assigned: tickets.filter((t) => t.assigned_to === currentUser.id && !['resolved', 'closed'].includes(t.status)).length,
          escalated: ticketStats.escalated,
        }}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <Header
          currentUser={currentUser}
          onLogout={handleLogout}
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          notifications={unreadNotifications}
          onNotificationClick={() => setShowNotifications(true)}
          onNavigate={setActiveView}
        />

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-6 overflow-auto">
          {renderView()}
        </main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 px-6 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-gray-500">
            <p>State Department for Petroleum - ICT Support Portal</p>
            <p>Republic of Kenya</p>
          </div>
        </footer>
      </div>

      {/* Ticket Modal */}
      {selectedTicket && (
        <TicketModal
          ticket={selectedTicket}
          notes={ticketNotes}
          officers={officers}
          currentUser={currentUser}
          onClose={() => setSelectedTicket(null)}
          onAddNote={handleAddNote}
          onAssign={handleAssign}
          onUpdateStatus={handleUpdateStatus}
          onEscalate={handleEscalate}
          onResolve={handleResolve}
        />
      )}

      {/* Notification Panel */}
      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
        notifications={notifications}
        onMarkAsRead={handleMarkAsRead}
        onMarkAllAsRead={handleMarkAllAsRead}
        onNotificationClick={(notification) => {
          setShowNotifications(false);
          const ticket = tickets.find((t) => t.ticket_number === notification.ticketNumber);
          if (ticket) handleTicketClick(ticket);
        }}
      />
    </div>
  );
};

export default AppLayout;