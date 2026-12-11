import { kv } from '@vercel/kv';
import { AuditLog } from '@/types';

const AUDIT_KEY = 'hostel:audit_logs';
const MAX_LOGS = 500;

interface AuditParams {
  adminId?: string;
  action: string;
  entityType: string;
  entityId?: string;
  beforeState?: Record<string, unknown>;
  afterState?: Record<string, unknown>;
  reason?: string;
}

export async function logAudit(params: AuditParams): Promise<void> {
  try {
    const entry: AuditLog = {
      id: crypto.randomUUID(),
      adminId: params.adminId,
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      beforeState: params.beforeState,
      afterState: params.afterState,
      reason: params.reason,
      createdAt: new Date().toISOString(),
    };

    const existing = (await kv.get<AuditLog[]>(AUDIT_KEY)) || [];
    const updated = [entry, ...existing].slice(0, MAX_LOGS);
    await kv.set(AUDIT_KEY, updated);
  } catch (error) {
    console.error('Audit log failed:', error);
    // Don't throw — audit logging should not break operations
  }
}

export async function getAuditLogs(
  filters?: {
    adminId?: string;
    entityType?: string;
    entityId?: string;
    limit?: number;
  }
): Promise<AuditLog[]> {
  try {
    const logs = (await kv.get<AuditLog[]>(AUDIT_KEY)) || [];

    let filtered = logs;
    if (filters?.adminId) {
      filtered = filtered.filter((l) => l.adminId === filters.adminId);
    }
    if (filters?.entityType) {
      filtered = filtered.filter((l) => l.entityType === filters.entityType);
    }
    if (filters?.entityId) {
      filtered = filtered.filter((l) => l.entityId === filters.entityId);
    }
    if (filters?.limit) {
      filtered = filtered.slice(0, filters.limit);
    }

    return filtered;
  } catch {
    return [];
  }
}
