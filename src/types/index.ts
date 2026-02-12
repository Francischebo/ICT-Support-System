// Type definitions for ICT Support System

export type UserRole = 'staff' | 'officer' | 'admin';

export type TicketCategory = 'hardware' | 'software' | 'network' | 'email' | 'phone' | 'printer' | 'other';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export type TicketStatus = 'open' | 'assigned' | 'in_progress' | 'pending_info' | 'escalated' | 'resolved' | 'closed';

export type NoteType = 'comment' | 'status_change' | 'assignment' | 'escalation' | 'resolution' | 'info_request';

export interface User {
  id: string;
  email: string;
  full_name: string;
  department: string;
  location?: string;
  phone?: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Ticket {
  id: string;
  ticket_number: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  requester_id?: string;
  requester_name: string;
  requester_email: string;
  requester_department: string;
  requester_location?: string;
  requester_phone?: string;
  assigned_to?: string;
  assigned_to_name?: string;
  escalated_to?: string;
  escalated_to_name?: string;
  escalation_reason?: string;
  escalated_at?: string;
  resolution_notes?: string;
  resolved_at?: string;
  closed_at?: string;
  sla_deadline?: string;
  created_at: string;
  updated_at: string;
}

export interface TicketNote {
  id: string;
  ticket_id: string;
  user_id?: string;
  user_name: string;
  user_role: UserRole;
  note_type: NoteType;
  content: string;
  is_internal: boolean;
  created_at: string;
}

export interface TicketAttachment {
  id: string;
  ticket_id: string;
  file_name: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  uploaded_by?: string;
  created_at: string;
}

export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  content: string;
  category: string;
  tags?: string[];
  view_count: number;
  is_published: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
}

export interface TicketStats {
  total: number;
  open: number;
  assigned: number;
  in_progress: number;
  pending_info: number;
  escalated: number;
  resolved: number;
  closed: number;
}

export interface DashboardStats {
  ticketStats: TicketStats;
  avgResolutionTime: number;
  slaCompliance: number;
  ticketsByCategory: { category: string; count: number }[];
  ticketsByPriority: { priority: string; count: number }[];
  recentTickets: Ticket[];
}
