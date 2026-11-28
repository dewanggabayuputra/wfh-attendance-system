import { useEffect, useState } from 'react';
import EmployeesPage from './pages/EmployeesPage';
import AttendanceMonitoringPage from './pages/AttendanceMonitoringPage';
import LoginPage from './pages/LoginPage';
import {
  useNotifications,
  type NotificationPagination,
} from './hooks/useNotifications';
import { isAuthenticated, clearToken } from './services/auth.service';
import './index.css';
import {
  listenForegroundMessages,
  registerPushNotification,
} from './services/firebase-messaging.service';
import { registerDeviceToken } from './services/notification.service';

type Page = 'employees' | 'attendance' | 'notifications';


function App() {
  const [loggedIn, setLoggedIn] = useState(isAuthenticated());
  const [page, setPage] = useState<Page>('employees');
  const {
    notifications,
    markAllAsRead,
    unreadCount,
    pagination,
    loading: notificationsLoading,
    goToPage,
  } = useNotifications(loggedIn);

  function handleLogout() {
    clearToken();
    setLoggedIn(false);
    setPage('employees');
  }

  useEffect(() => {
    if (!loggedIn) {
      return;
    }

    let unsubscribe: (() => void) | undefined;
    let active = true;

    async function setupPushNotifications() {
      if (!('Notification' in window) || Notification.permission === 'denied') {
        return;
      }

      try {
        const token = await registerPushNotification();
        if (!active) return;

        await registerDeviceToken(token);

        const unsub = await listenForegroundMessages((rawPayload) => {
          console.log('Foreground message received:', rawPayload);
          const payload = rawPayload as {
            data?: { title?: string; body?: string; url?: string };
          };
          const data = payload?.data ?? {};
          if (Notification.permission === 'granted') {
            new Notification(data.title || 'HR Notification', {
              body: data.body || 'An employee profile was updated',
              icon: '/favicon.svg',
            });
          }
        });

        if (active) {
          unsubscribe = unsub;
        } else {
          unsub?.();
        }
      } catch (error) {
        console.warn('Auto push notification setup skipped:', error);
      }
    }

    void setupPushNotifications();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [loggedIn]);

  if (!loggedIn) {
    return <LoginPage onLogin={() => setLoggedIn(true)} />;
  }

  const navItems: { key: Page; label: string; icon: string }[] = [
    { key: 'employees',     label: 'Manajemen Karyawan', icon: '👥' },
    { key: 'attendance',    label: 'Monitor Kehadiran',  icon: '📊' },
    { key: 'notifications', label: 'Notifikasi',         icon: '🔔' },
  ];

  const pageTitle: Record<Page, string> = {
    employees:     'Manajemen Karyawan',
    attendance:    'Monitor Kehadiran',
    notifications: 'Notifikasi Profil',
  };

  return (
    <div id="root" style={{ display: 'flex', minHeight: '100svh' }}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">🛡️</div>
          <div>
            <div className="sidebar-brand">WorkFlow HRIS</div>
            <div className="sidebar-role-badge">HR Admin Portal</div>
          </div>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-label">Menu Utama</div>
          {navItems.map(({ key, label, icon }) => (
            <button
              key={key}
              id={`sidebar-${key}`}
              className={`sidebar-nav-btn${page === key ? ' active' : ''}`}
              onClick={() => {
                setPage(key);
                if (key === 'notifications') {
                  void markAllAsRead().catch((error: unknown) =>
                    console.error(error),
                  );
                }
              }}
            >
              <span className="sidebar-nav-icon">{icon}</span>
              {label}
              {key === 'notifications' && unreadCount > 0 && (
                <span
                  className="badge badge-danger"
                  style={{ marginLeft: 'auto', fontSize: 10, padding: '2px 7px' }}
                >
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">HR</div>
            <div>
              <div className="sidebar-username">HR Admin</div>
              <div className="sidebar-userrole">Administrator</div>
            </div>
          </div>
          <button
            id="hr-logout-btn"
            className="btn btn-secondary btn-full btn-sm"
            onClick={handleLogout}
          >
            Keluar
          </button>
        </div>
      </aside>
      {/* Main */}
      <div className="main-content">
        {/* Top Bar */}
        <header className="topbar">
          <span className="topbar-title">{pageTitle[page]}</span>
          {unreadCount > 0 && (
            <span className="badge badge-info">
              🔔 {unreadCount} notifikasi belum dibaca
            </span>
          )}
        </header>

        {/* Page Content */}
        <div className="page-wrapper">
          {page === 'employees'     && <EmployeesPage />}
          {page === 'attendance'    && <AttendanceMonitoringPage />}
          {page === 'notifications' && (
            <NotificationsPanel
              notifications={notifications}
              pagination={pagination}
              loading={notificationsLoading}
              onPageChange={goToPage}
            />
          )}
        </div>
      </div>
    </div>
  );
}

/* ===== Notifications Panel ===== */
interface Notification {
  eventId: string;
  employeeId: string;
  employeeName: string;
  changedFields: string[];
  changedAt: string;
  isRead: boolean;
}

const changedFieldLabels: Record<string, string> = {
  name: 'Nama',
  email: 'Email',
  position: 'Jabatan',
  phoneNumber: 'Nomor telepon',
  photoUrl: 'Foto profil',
  role: 'Peran',
  isActive: 'Status akun',
  password: 'Kata sandi',
};

function formatChangedField(field: string) {
  return (
    changedFieldLabels[field] ??
    field
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (letter) => letter.toUpperCase())
  );
}

function NotificationsPanel({
  notifications,
  pagination,
  loading,
  onPageChange,
}: {
  notifications: Notification[];
  pagination: NotificationPagination;
  loading: boolean;
  onPageChange: (page: number) => void;
}) {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Notifikasi Pembaruan Profil</h1>
        <p className="page-subtitle">
          Daftar perubahan data karyawan yang perlu diperhatikan
        </p>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table className="table-hris">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Perubahan</th>
                <th>Waktu</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((item) => (
                <tr key={item.eventId}>
                  <td>{item.employeeName}</td>
                  <td>{item.changedFields.map(formatChangedField).join(', ')}</td>
                  <td>
                    {new Date(item.changedAt).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </td>
                  <td>
                    <span className={`badge ${item.isRead ? 'badge-muted' : 'badge-info'}`}>
                      {item.isRead ? 'Dibaca' : 'Baru'}
                    </span>
                  </td>
                </tr>
              ))}
              {notifications.length === 0 && (
                <tr>
                  <td colSpan={4} className="table-empty">
                    <div className="table-empty-icon">
                      {loading ? '⏳' : '🔕'}
                    </div>
                    <p>{loading ? 'Memuat notifikasi...' : 'Tidak ada notifikasi'}</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            disabled={loading || pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            Sebelumnya
          </button>
          <span className="pagination-info">
            {pagination.total === 0
              ? '0 notifikasi'
              : `Halaman ${pagination.page} dari ${pagination.totalPages} · ${pagination.total} notifikasi`}
          </span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={
              loading ||
              pagination.totalPages === 0 ||
              pagination.page >= pagination.totalPages
            }
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
