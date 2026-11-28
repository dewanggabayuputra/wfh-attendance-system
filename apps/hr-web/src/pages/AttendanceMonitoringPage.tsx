import { useEffect, useState } from 'react';
import { hrApiRequest } from '../lib/api';
import {
  employeeRequest,
  type Employee,
} from '../services/employee.service';

interface Attendance {
  id: string;
  employeeId: string;
  attendanceDate: string;
  checkInAt: string | null;
  checkOutAt: string | null;
  status: string;
}

function AttendanceMonitoringPage() {
  const [records, setRecords]       = useState<Attendance[]>([]);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [employeeMap, setEmployeeMap] = useState<Record<string, Employee>>({});

  async function loadRecords() {
    setLoading(true);
    setError('');
    try {
      const [attendanceResult, employeeResult] = await Promise.all([
        hrApiRequest(`/attendance/admin?page=${page}&limit=10`),
        employeeRequest('/admin/employees?page=1&limit=100'),
      ]);

      setRecords(attendanceResult.data);
      setTotalPages(attendanceResult.pagination.totalPages);

      const mapping: Record<string, Employee> = {};
      for (const emp of employeeResult.data) {
        mapping[emp.id] = emp;
      }
      setEmployeeMap(mapping);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data kehadiran');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadRecords(); }, [page]);

  const statusBadge = (status: string) => {
    const cls: Record<string, string> = {
      PRESENT: 'badge-success',
      LATE:    'badge-warning',
      ABSENT:  'badge-danger',
    };
    const labels: Record<string, string> = {
      PRESENT: 'Hadir',
      LATE:    'Terlambat',
      ABSENT:  'Absen',
    };
    return (
      <span className={`badge ${cls[status] ?? 'badge-muted'}`}>
        {labels[status] ?? status}
      </span>
    );
  };

  function fmtTime(date: string | null) {
    if (!date) return '—';
    return new Date(date).toLocaleTimeString('id-ID', {
      hour: '2-digit', minute: '2-digit', hour12: false,
    });
  }

  function fmtDate(date: string) {
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  }

  const presentCount = records.filter((r) => r.status === 'PRESENT').length;
  const lateCount    = records.filter((r) => r.status === 'LATE').length;
  const absentCount  = records.filter((r) => r.status === 'ABSENT').length;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Monitor Kehadiran</h1>
        <p className="page-subtitle">Data kehadiran seluruh karyawan (hanya baca)</p>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon purple">📊</div>
          <div>
            <div className="stat-value">{records.length}</div>
            <div className="stat-label">Total Record (Halaman ini)</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div>
            <div className="stat-value">{presentCount}</div>
            <div className="stat-label">Hadir</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning">⏰</div>
          <div>
            <div className="stat-value">{lateCount}</div>
            <div className="stat-label">Terlambat</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--danger-bg)' }}>❌</div>
          <div>
            <div className="stat-value">{absentCount}</div>
            <div className="stat-label">Absen</div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && <div className="alert alert-error"><span>⚠️</span>{error}</div>}

      {/* Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">📋 Data Kehadiran Karyawan</h2>
          {loading && (
            <span className="badge badge-info">
              <span className="spinner" style={{ borderTopColor: 'var(--accent-light)', borderColor: 'var(--accent-bg)', width: 10, height: 10 }} />
              &nbsp;Memuat...
            </span>
          )}
        </div>

        <div className="table-wrapper">
          <table className="table-hris">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Email</th>
                <th>Tanggal</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {records.map((item) => {
                const emp = employeeMap[item.employeeId];
                const initials = emp
                  ? emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
                  : '??';
                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: '50%',
                          background: 'var(--accent-bg)', border: '1px solid var(--accent-border)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 11, fontWeight: 700, color: 'var(--accent-light)',
                          flexShrink: 0,
                        }}>
                          {initials}
                        </div>
                        <span style={{ fontWeight: 600 }}>{emp?.name ?? item.employeeId}</span>
                      </div>
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{emp?.email ?? '—'}</td>
                    <td>{fmtDate(item.attendanceDate)}</td>
                    <td style={{ color: 'var(--success)', fontWeight: 600 }}>{fmtTime(item.checkInAt)}</td>
                    <td style={{ color: 'var(--cyan)', fontWeight: 600 }}>{fmtTime(item.checkOutAt)}</td>
                    <td>{statusBadge(item.status)}</td>
                  </tr>
                );
              })}
              {!loading && records.length === 0 && (
                <tr>
                  <td colSpan={6} className="table-empty">
                    <div className="table-empty-icon">📭</div>
                    <p>Belum ada data kehadiran</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <button
            className="btn btn-secondary btn-sm"
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => p - 1)}
          >
            ← Sebelumnya
          </button>
          <span className="pagination-info">
            Halaman <strong>{page}</strong> dari <strong>{totalPages}</strong>
          </span>
          <button
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Berikutnya →
          </button>
        </div>
      </div>
    </div>
  );
}

export default AttendanceMonitoringPage;
