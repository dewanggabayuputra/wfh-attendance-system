
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { getToken } from '../services/auth.service';

const API_URL = 'http://localhost:3003';
const PAGE_SIZE = 10;

interface ProfileUpdatedEvent {
  eventId: string;
  employeeId: string;
  employeeName: string;
  email: string;
  changedFields: string[];
  changedAt: string;
}

interface Notification extends ProfileUpdatedEvent {
  isRead: boolean;
}

interface AuditLogRecord {
  eventId: string;
  employeeId: string;
  employeeName: string;
  email: string;
  changedFields: string[];
  occurredAt: string;
  isRead: boolean;
}

interface AuditLogResponse {
  data: AuditLogRecord[];
  unreadCount: number;
  pagination: NotificationPagination;
}

export interface NotificationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export function useNotifications(enabled: boolean) {
  const [notifications, setNotifications] =
    useState<Notification[]>([]);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<NotificationPagination>({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const pageRef = useRef(page);
  const seenEventIds = useRef(new Set<string>());

  useEffect(() => {
    if (!enabled) {
      return;
    }

    pageRef.current = page;

    const token = getToken();
    if (!token) {
      return;
    }

    let active = true;

    async function loadHistory() {
      setLoading(true);
      try {
        const response = await fetch(
          `${API_URL}/audit-logs?page=${page}&limit=${PAGE_SIZE}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error('Failed to load audit history');
        }

        const result: AuditLogResponse = await response.json();

        if (active) {
          const records = result.data.map((item) => ({
            eventId: item.eventId,
            employeeId: item.employeeId,
            employeeName: item.employeeName,
            email: item.email,
            changedFields: item.changedFields,
            changedAt: item.occurredAt,
            isRead: item.isRead,
          }));
          seenEventIds.current = new Set(
            records.map((item) => item.eventId),
          );
          setNotifications(records);
          setPagination(result.pagination);
          setUnreadCount(result.unreadCount);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadHistory();

    return () => {
      active = false;
    };
  }, [enabled, page]);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const token = getToken();
    if (!token) {
      return;
    }

    const socket = io(
      'http://localhost:3003/notifications',
      {
        auth: {
          token,
        },
      },
    );

    socket.on(
      'employee.profile.updated',
      (data: ProfileUpdatedEvent) => {
        if (seenEventIds.current.has(data.eventId)) {
          return;
        }
        seenEventIds.current.add(data.eventId);

        if (pageRef.current === 1) {
          setNotifications((previous) =>
            [{ ...data, isRead: false }, ...previous].slice(0, PAGE_SIZE),
          );
        }
        setUnreadCount((previous) => previous + 1);
        setPagination((previous) => {
          const total = previous.total + 1;
          return {
            ...previous,
            total,
            totalPages: Math.ceil(total / PAGE_SIZE),
          };
        });
      },
    );

    return () => {
      socket.disconnect();
    };
  }, [enabled]);

  function goToPage(nextPage: number) {
    setPage(Math.max(1, Math.min(pagination.totalPages, nextPage)));
  }

  async function markAllAsRead() {
    const eventIdsAtClick = new Set(
      notifications.map((notification) => notification.eventId),
    );
    const token = getToken();
    if (!token) {
      throw new Error('You must be logged in to mark notifications as read');
    }

    const response = await fetch(`${API_URL}/audit-logs/read`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    const result = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(
        result?.message ?? 'Failed to mark notifications as read',
      );
    }

    setNotifications((previous) =>
      previous.map((item) =>
        eventIdsAtClick.has(item.eventId)
          ? { ...item, isRead: true }
          : item,
      ),
    );
    setUnreadCount(0);
  }

  return {
    notifications,
    markAllAsRead,
    unreadCount,
    pagination,
    loading,
    goToPage,
  };
}
