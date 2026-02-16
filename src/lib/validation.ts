/**
 * Data Validation & Security Layer
 * 
 * Ensures all analytics data is:
 * - Type-safe
 * - NULL-safe
 * - Within expected ranges
 * - Properly formatted
 * - Security-validated
 * 
 * This layer acts as a "data firewall" for analytics computations
 */

import { Ticket, TicketStatus, TicketPriority, UserRole } from '@/types';

// ============================================================================
// VALIDATION CONSTANTS
// ============================================================================

export const VALID_TICKET_STATUSES: TicketStatus[] = [
  'open',
  'assigned',
  'in_progress',
  'pending_info',
  'escalated',
  'resolved',
  'closed',
];

export const VALID_PRIORITIES: TicketPriority[] = [
  'critical',
  'high',
  'medium',
  'low',
];

export const VALID_CATEGORIES = [
  'hardware',
  'software',
  'network',
  'email',
  'phone',
  'printer',
  'other',
];

export const VALID_ROLES: UserRole[] = ['staff', 'officer', 'admin'];

// ============================================================================
// TICKET VALIDATION
// ============================================================================

/**
 * Validate individual ticket data
 * Returns errors array if invalid, empty if valid
 */
export function validateTicket(ticket: Ticket): string[] {
  const errors: string[] = [];

  // Required fields
  if (!ticket.id || typeof ticket.id !== 'string') {
    errors.push('Ticket ID is required and must be a string');
  }

  if (!ticket.created_at || !isValidISODate(ticket.created_at)) {
    errors.push('Ticket created_at must be valid ISO 8601 date');
  }

  // Status validation
  if (!VALID_TICKET_STATUSES.includes(ticket.status)) {
    errors.push(`Invalid ticket status: ${ticket.status}`);
  }

  // Priority validation
  if (!VALID_PRIORITIES.includes(ticket.priority)) {
    errors.push(`Invalid ticket priority: ${ticket.priority}`);
  }

  // Category validation
  if (!VALID_CATEGORIES.includes(ticket.category)) {
    errors.push(`Invalid ticket category: ${ticket.category}`);
  }

  // Timestamp validation (if provided)
  if (ticket.resolved_at && !isValidISODate(ticket.resolved_at)) {
    errors.push('Ticket resolved_at must be valid ISO 8601 date');
  }

  if (ticket.closed_at && !isValidISODate(ticket.closed_at)) {
    errors.push('Ticket closed_at must be valid ISO 8601 date');
  }

  if (ticket.sla_deadline && !isValidISODate(ticket.sla_deadline)) {
    errors.push('Ticket sla_deadline must be valid ISO 8601 date');
  }

  if (ticket.escalated_at && !isValidISODate(ticket.escalated_at)) {
    errors.push('Ticket escalated_at must be valid ISO 8601 date');
  }

  // Logical validation
  if (ticket.resolved_at && ticket.created_at) {
    const created = new Date(ticket.created_at).getTime();
    const resolved = new Date(ticket.resolved_at).getTime();
    if (resolved < created) {
      errors.push('Ticket resolved_at cannot be before created_at');
    }
  }

  if (ticket.sla_deadline && ticket.created_at) {
    const created = new Date(ticket.created_at).getTime();
    const deadline = new Date(ticket.sla_deadline).getTime();
    if (deadline <= created) {
      errors.push('Ticket sla_deadline must be after created_at');
    }
  }

  return errors;
}

/**
 * Validate ticket array for analytics
 * Filters out invalid tickets and returns valid ones
 */
export function validateTicketArray(tickets: unknown[]): Ticket[] {
  if (!Array.isArray(tickets)) {
    console.error('Expected array of tickets, got:', typeof tickets);
    return [];
  }

  return tickets.filter((ticket, index) => {
    if (typeof ticket !== 'object' || ticket === null) {
      console.warn(`Ticket at index ${index} is not an object`);
      return false;
    }

    const errors = validateTicket(ticket as Ticket);
    if (errors.length > 0) {
      console.warn(`Ticket ${(ticket as any).id || index} validation failed:`, errors);
      return false;
    }

    return true;
  }) as Ticket[];
}

// ============================================================================
// TIMESTAMP VALIDATION
// ============================================================================

/**
 * Validate ISO 8601 date string
 */
export function isValidISODate(dateString: string | null | undefined): boolean {
  if (!dateString) return true; // NULL is allowed

  try {
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
  } catch {
    return false;
  }
}

/**
 * Convert ISO date to milliseconds since epoch
 * Returns null if invalid
 */
export function dateToMillis(dateString: string | null | undefined): number | null {
  if (!isValidISODate(dateString)) return null;
  if (!dateString) return null;

  return new Date(dateString).getTime();
}

/**
 * Calculate time difference in hours (safe)
 * Returns null if either date is invalid
 */
export function getHoursDifference(
  endDate: string | null | undefined,
  startDate: string | null | undefined
): number | null {
  const startMs = dateToMillis(startDate);
  const endMs = dateToMillis(endDate);

  if (startMs === null || endMs === null) return null;

  return (endMs - startMs) / (1000 * 60 * 60);
}

// ============================================================================
// CALCULATION SAFETY FUNCTIONS
// ============================================================================

/**
 * Safe division (NULLIF pattern)
 * Returns 0 if denominator is 0 or null
 */
export function safeDivide(numerator: number, denominator: number): number {
  if (denominator === 0 || denominator === null || isNaN(denominator)) {
    return 0;
  }
  return numerator / denominator;
}

/**
 * Safe average calculation
 * Returns null if array is empty
 */
export function safeAverage(values: number[]): number | null {
  if (!Array.isArray(values) || values.length === 0) return null;

  const validValues = values.filter(v => typeof v === 'number' && !isNaN(v));
  if (validValues.length === 0) return null;

  const sum = validValues.reduce((a, b) => a + b, 0);
  return sum / validValues.length;
}

/**
 * Safe median calculation
 * Returns null if array is empty
 */
export function safeMedian(values: number[]): number | null {
  if (!Array.isArray(values) || values.length === 0) return null;

  const validValues = values.filter(v => typeof v === 'number' && !isNaN(v));
  if (validValues.length === 0) return null;

  const sorted = [...validValues].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 0
    ? (sorted[mid - 1] + sorted[mid]) / 2
    : sorted[mid];
}

/**
 * Safe percentage calculation
 * Returns 0 if denominator is 0
 */
export function safePercentage(value: number, total: number): number {
  if (total === 0 || total === null || isNaN(total)) {
    return 0;
  }
  return (value / total) * 100;
}

/**
 * Round to 2 decimal places safely
 */
export function roundToTwo(value: number | null | undefined): number {
  if (value === null || value === undefined || isNaN(value)) {
    return 0;
  }
  return Math.round(value * 100) / 100;
}

// ============================================================================
// RANGE VALIDATION
// ============================================================================

/**
 * Validate that a percentage is within 0-100 range
 */
export function isValidPercentage(value: number): boolean {
  return typeof value === 'number' && value >= 0 && value <= 100 && !isNaN(value);
}

/**
 * Validate that a count is non-negative
 */
export function isValidCount(value: number): boolean {
  return typeof value === 'number' && value >= 0 && Number.isInteger(value);
}

/**
 * Validate that hours value is positive
 */
export function isValidHours(value: number | null): boolean {
  if (value === null) return true;
  return typeof value === 'number' && value >= 0 && !isNaN(value);
}

// ============================================================================
// SANITIZATION FUNCTIONS
// ============================================================================

/**
 * Sanitize metric object for JSON serialization
 * Replaces NaN and Infinity with null
 */
export function sanitizeMetrics(metrics: Record<string, any>): Record<string, any> {
  const sanitized: Record<string, any> = {};

  Object.entries(metrics).forEach(([key, value]) => {
    if (typeof value === 'number') {
      if (!isNaN(value) && isFinite(value)) {
        sanitized[key] = roundToTwo(value);
      } else {
        sanitized[key] = null;
      }
    } else {
      sanitized[key] = value;
    }
  });

  return sanitized;
}

// ============================================================================
// SECURITY VALIDATION
// ============================================================================

/**
 * Validate RBAC access
 * Checks if user role can access data
 */
export function validateRoleAccess(
  userRole: UserRole,
  requiredRoles: UserRole[]
): boolean {
  return requiredRoles.includes(userRole);
}

/**
 * Validate department access
 * Checks if officer can access department data
 */
export function validateDepartmentAccess(
  userDepartment: string | null,
  ticketDepartment: string
): boolean {
  // Admin has full access (null department)
  if (userDepartment === null) return true;

  // Department must match
  return userDepartment === ticketDepartment;
}

/**
 * Validate user ownership
 * For staff viewing their own tickets
 */
export function validateUserOwnership(userId: string, ticketRequesterId: string | undefined): boolean {
  return userId === ticketRequesterId;
}

// ============================================================================
// COMPREHENSIVE VALIDATION
// ============================================================================

/**
 * Comprehensive analytics data validation
 * Returns validation result with details
 */
export function performComprehensiveValidation(
  tickets: Ticket[],
  userRole: UserRole
): {
  isValid: boolean;
  validTickets: Ticket[];
  invalidTickets: Ticket[];
  errors: string[];
  stats: {
    totalReceived: number;
    validCount: number;
    invalidCount: number;
    invalidPercentage: number;
  };
} {
  const result = {
    isValid: true,
    validTickets: [] as Ticket[],
    invalidTickets: [] as Ticket[],
    errors: [] as string[],
    stats: {
      totalReceived: 0,
      validCount: 0,
      invalidCount: 0,
      invalidPercentage: 0,
    },
  };

  // Overall array validation
  if (!Array.isArray(tickets)) {
    result.isValid = false;
    result.errors.push('Input must be an array of tickets');
    return result;
  }

  result.stats.totalReceived = tickets.length;

  // Validate each ticket
  tickets.forEach((ticket, idx) => {
    const errors = validateTicket(ticket);

    if (errors.length > 0) {
      result.validTickets = result.validTickets; // Keep list
      result.invalidTickets.push(ticket);
      result.errors.push(`Ticket ${idx}: ${errors.join('; ')}`);
    } else {
      result.validTickets.push(ticket);
    }
  });

  result.stats.validCount = result.validTickets.length;
  result.stats.invalidCount = result.invalidTickets.length;
  result.stats.invalidPercentage =
    result.stats.totalReceived > 0
      ? (result.stats.invalidCount / result.stats.totalReceived) * 100
      : 0;

  // If more than 5% invalid, flag as warning
  if (result.stats.invalidPercentage > 5) {
    result.isValid = false;
    result.errors.push(
      `Data quality warning: ${result.stats.invalidPercentage.toFixed(2)}% of tickets are invalid`
    );
  }

  return result;
}

export default {
  validateTicket,
  validateTicketArray,
  isValidISODate,
  dateToMillis,
  getHoursDifference,
  safeDivide,
  safeAverage,
  safeMedian,
  safePercentage,
  roundToTwo,
  isValidPercentage,
  isValidCount,
  isValidHours,
  sanitizeMetrics,
  validateRoleAccess,
  validateDepartmentAccess,
  validateUserOwnership,
  performComprehensiveValidation,
};
