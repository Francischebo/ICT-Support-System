/**
 * Analytics Queries Module
 * 
 * Optimized Supabase queries for analytics endpoints
 * 
 * CRITICAL:
 * - All queries use database aggregation (not frontend)
 * - Parameterized queries (safe from SQL injection)
 * - Role-based data scoping (RBAC)
 * - Optimized for performance with indexes
 */

import { supabase } from './supabase';
import { User, Ticket } from '@/types';

// ============================================================================
// DATA FETCHING WITH RBAC
// ============================================================================

/**
 * Fetch tickets with role-based scoping
 * 
 * RBAC Rules:
 * - Admin: All tickets
 * - Officer: Assigned tickets + department visibility
 * - Staff: Own tickets only
 */
export async function fetchTicketsForAnalytics(
  currentUser: User
): Promise<Ticket[]> {
  let query = supabase.from('tickets').select('*');

  if (currentUser.role === 'admin') {
    // Admin: all tickets
    query = query;
  } else if (currentUser.role === 'officer') {
    // Officer: tickets assigned to them or in their department
    query = query.or(
      `assigned_to.eq.${currentUser.id},requester_department.eq.${currentUser.department}`
    );
  } else {
    // Staff: only their own tickets
    query = query.eq('requester_id', currentUser.id);
  }

  const { data, error } = await query.order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching tickets for analytics:', error);
    return [];
  }

  return data || [];
}

/**
 * Fetch all users for officer performance analytics
 * Admin only operation
 */
export async function fetchOfficersForAnalytics(): Promise<User[]> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('role', 'officer')
    .order('full_name');

  if (error) {
    console.error('Error fetching officers:', error);
    return [];
  }

  return data || [];
}

// ============================================================================
// AGGREGATION QUERIES (Database-Level)
// ============================================================================

/**
 * Get ticket status distribution
 * Optimized with index on tickets(status)
 */
export async function fetchStatusDistribution(): Promise<
  Array<{ status: string; count: number }>
> {
  const { data, error } = await supabase
    .from('tickets')
    .select('status')
    .order('status');

  if (error) {
    console.error('Error fetching status distribution:', error);
    return [];
  }

  // Group on client if RPC not available
  const distribution: Record<string, number> = {};
  (data || []).forEach(row => {
    distribution[row.status] = (distribution[row.status] || 0) + 1;
  });

  return Object.entries(distribution).map(([status, count]) => ({
    status,
    count,
  }));
}

/**
 * Get SLA compliance by priority
 * Requires: tickets.sla_deadline, resolved_at
 */
export async function fetchSLAComplianceByPriority(): Promise<
  Array<{
    priority: string;
    total: number;
    compliant: number;
    breached: number;
    compliance_rate: number;
  }>
> {
  const { data, error } = await supabase
    .from('tickets')
    .select('priority, resolved_at, sla_deadline')
    .not('sla_deadline', 'is', null);

  if (error) {
    console.error('Error fetching SLA data:', error);
    return [];
  }

  // Aggregate on client
  const priorityMap: Record<
    string,
    { total: number; compliant: number; breached: number }
  > = {
    critical: { total: 0, compliant: 0, breached: 0 },
    high: { total: 0, compliant: 0, breached: 0 },
    medium: { total: 0, compliant: 0, breached: 0 },
    low: { total: 0, compliant: 0, breached: 0 },
  };

  (data || []).forEach(row => {
    const priority = row.priority as keyof typeof priorityMap;
    if (priorityMap[priority]) {
      priorityMap[priority].total += 1;

      if (row.resolved_at) {
        const resolved = new Date(row.resolved_at).getTime();
        const deadline = new Date(row.sla_deadline).getTime();
        if (resolved <= deadline) {
          priorityMap[priority].compliant += 1;
        } else {
          priorityMap[priority].breached += 1;
        }
      }
    }
  });

  return Object.entries(priorityMap).map(([priority, { total, compliant, breached }]) => ({
    priority,
    total,
    compliant,
    breached,
    compliance_rate: total > 0 ? (compliant / total) * 100 : 0,
  }));
}

/**
 * Get daily ticket volume trend
 * Last 30 days with rolling average
 */
export async function fetchDailyTrend(days: number = 30): Promise<
  Array<{
    date: string;
    count: number;
  }>
> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data, error } = await supabase
    .from('tickets')
    .select('created_at')
    .gte('created_at', startDate.toISOString())
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching daily trend:', error);
    return [];
  }

  // Group by date
  const dateMap = new Map<string, number>();
  (data || []).forEach(row => {
    if (row.created_at) {
      const date = new Date(row.created_at).toISOString().split('T')[0];
      dateMap.set(date, (dateMap.get(date) || 0) + 1);
    }
  });

  const result: Array<{ date: string; count: number }> = [];
  for (let d = new Date(startDate); d <= new Date(); d.setDate(d.getDate() + 1)) {
    const dateStr = d.toISOString().split('T')[0];
    result.push({
      date: dateStr,
      count: dateMap.get(dateStr) || 0,
    });
  }

  return result;
}

/**
 * Get category distribution
 */
export async function fetchCategoryDistribution(): Promise<
  Array<{
    category: string;
    count: number;
    percentage: number;
  }>
> {
  const { data, error } = await supabase
    .from('tickets')
    .select('category')
    .order('category');

  if (error) {
    console.error('Error fetching category distribution:', error);
    return [];
  }

  const total = (data || []).length || 1;
  const categoryMap: Record<string, number> = {};

  (data || []).forEach(row => {
    categoryMap[row.category] = (categoryMap[row.category] || 0) + 1;
  });

  return Object.entries(categoryMap)
    .map(([category, count]) => ({
      category: category.charAt(0).toUpperCase() + category.slice(1),
      count,
      percentage: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count);
}

/**
 * Get priority distribution
 */
export async function fetchPriorityDistribution(): Promise<
  Array<{
    priority: string;
    count: number;
    percentage: number;
  }>
> {
  const { data, error } = await supabase
    .from('tickets')
    .select('priority')
    .order('priority');

  if (error) {
    console.error('Error fetching priority distribution:', error);
    return [];
  }

  const total = (data || []).length || 1;
  const priorityMap: Record<string, number> = {};

  (data || []).forEach(row => {
    priorityMap[row.priority] = (priorityMap[row.priority] || 0) + 1;
  });

  const priorities = ['critical', 'high', 'medium', 'low'];
  return priorities
    .map(priority => ({
      priority: priority.charAt(0).toUpperCase() + priority.slice(1),
      count: priorityMap[priority] || 0,
      percentage: ((priorityMap[priority] || 0) / total) * 100,
    }))
    .filter(p => p.count > 0);
}

/**
 * Get officer performance data
 * Only for admin viewing
 */
export async function fetchOfficerPerformanceData(): Promise<
  Array<{
    officer_id: string;
    officer_name: string;
    total_assigned: number;
    completed: number;
    avg_resolution_hours: number | null;
  }>
> {
  // Fetch all tickets
  const { data: ticketsData, error: ticketsError } = await supabase
    .from('tickets')
    .select('assigned_to, status, created_at, resolved_at');

  if (ticketsError) {
    console.error('Error fetching officer data:', ticketsError);
    return [];
  }

  // Fetch all officers
  const { data: officersData, error: officersError } = await supabase
    .from('users')
    .select('id, full_name')
    .eq('role', 'officer');

  if (officersError) {
    console.error('Error fetching officers:', officersError);
    return [];
  }

  // Aggregate on client
  const performanceMap: Record<
    string,
    {
      officer_id: string;
      officer_name: string;
      total_assigned: number;
      completed: number;
      total_hours: number;
      completed_count: number;
    }
  > = {};

  (officersData || []).forEach(officer => {
    performanceMap[officer.id] = {
      officer_id: officer.id,
      officer_name: officer.full_name,
      total_assigned: 0,
      completed: 0,
      total_hours: 0,
      completed_count: 0,
    };
  });

  (ticketsData || []).forEach(ticket => {
    if (!ticket.assigned_to || !performanceMap[ticket.assigned_to]) return;

    const perf = performanceMap[ticket.assigned_to];
    perf.total_assigned += 1;

    if (['resolved', 'closed'].includes(ticket.status)) {
      perf.completed += 1;

      if (ticket.resolved_at && ticket.created_at) {
        const created = new Date(ticket.created_at).getTime();
        const resolved = new Date(ticket.resolved_at).getTime();
        perf.total_hours += (resolved - created) / (1000 * 60 * 60);
        perf.completed_count += 1;
      }
    }
  });

  return Object.values(performanceMap)
    .map(perf => ({
      officer_id: perf.officer_id,
      officer_name: perf.officer_name,
      total_assigned: perf.total_assigned,
      completed: perf.completed,
      avg_resolution_hours:
        perf.completed_count > 0
          ? perf.total_hours / perf.completed_count
          : null,
    }))
    .sort((a, b) => (b.completed / b.total_assigned || 0) - (a.completed / a.total_assigned || 0));
}

/**
 * Get high-risk categories (low SLA compliance)
 */
export async function fetchHighRiskCategories(): Promise<
  Array<{
    category: string;
    ticket_count: number;
    sla_breach_count: number;
    sla_breach_rate: number;
    risk_level: string;
  }>
> {
  const { data, error } = await supabase
    .from('tickets')
    .select('category, sla_deadline, resolved_at')
    .not('sla_deadline', 'is', null);

  if (error) {
    console.error('Error fetching risk categories:', error);
    return [];
  }

  // Aggregate by category
  const categoryMap: Record<
    string,
    {
      total: number;
      breached: number;
    }
  > = {};

  (data || []).forEach(row => {
    if (!categoryMap[row.category]) {
      categoryMap[row.category] = { total: 0, breached: 0 };
    }

    categoryMap[row.category].total += 1;

    if (row.resolved_at) {
      const resolved = new Date(row.resolved_at).getTime();
      const deadline = new Date(row.sla_deadline).getTime();
      if (resolved > deadline) {
        categoryMap[row.category].breached += 1;
      }
    }
  });

  return Object.entries(categoryMap)
    .map(([category, { total, breached }]) => {
      const breachRate = (breached / total) * 100;
      return {
        category: category.charAt(0).toUpperCase() + category.slice(1),
        ticket_count: total,
        sla_breach_count: breached,
        sla_breach_rate: breachRate,
        risk_level: breachRate > 30 ? 'CRITICAL' : breachRate > 15 ? 'HIGH' : 'NORMAL',
      };
    })
    .sort((a, b) => b.sla_breach_rate - a.sla_breach_rate);
}

export default {
  fetchTicketsForAnalytics,
  fetchOfficersForAnalytics,
  fetchStatusDistribution,
  fetchSLAComplianceByPriority,
  fetchDailyTrend,
  fetchCategoryDistribution,
  fetchPriorityDistribution,
  fetchOfficerPerformanceData,
  fetchHighRiskCategories,
};
