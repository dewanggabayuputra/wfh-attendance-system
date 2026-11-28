import { useEffect, useState } from 'react';
import {
  attendanceService,
  type Attendance,
} from '../services/attendance.service';

function formatDateInput(date: Date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
}

function AttendancePage() {
  const [todayAttendance, setTodayAttendance] = useState<Attendance | null>(null);
  const [history, setHistory]   = useState<Attendance[]>([]);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [success, setSuccess]   = useState('');
  const [toDate, setToDate] = useState(() => formatDateInput(new Date()));
  const [fromDate, setFromDate] = useState(() => `${toDate.slice(0, 7)}-01`);
  const [appliedToDate, setAppliedToDate] = useState(toDate);
  const [appliedFromDate, setAppliedFromDate] = useState(fromDate);

  async function loadAttendance(
    startDate = appliedFromDate,
    endDate = appliedToDate,
  ) {
    if (startDate > endDate) {
      setError('Tanggal From harus sebelum atau sama dengan To');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const todayKey = formatDateInput(new Date());
      const [result, todayResult] = await Promise.all([
        attendanceService.getMySummary(startDate, endDate),
        attendanceService.getMySummary(todayKey, todayKey),
      ]);

      setHistory(result);
      setAppliedFromDate(startDate);
      setAppliedToDate(endDate);
      setTodayAttendance(
        todayResult.find(
          (item: Attendance) =>
            formatDateInput(new Date(item.attendanceDate)) === todayKey,
        ) ?? null,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data kehadiran');
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckIn() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await attendanceService.checkIn();
      setSuccess('Check-in berhasil! 🎉');
      await loadAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check-in gagal');
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckOut() {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await attendanceService.checkOut();
      setSuccess('Check-out berhasil! ✅');
      await loadAttendance();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Check-out gagal');
    } finally {
      setLoading(false);
    }
  }

  function fmtDate(date: string) {
    return new Date(date).toLocaleDateString('id-ID', {
      day: '2-digit', month: 'short', year: 'numeric',
    });
  }

  function fmtTime(date: string | null) {
    if (!date) return '-';
    return new Intl.DateTimeFormat('id-ID', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit', minute: '2-digit', hour12: false,
    }).format(new Date(date));
  }

  useEffect(() => { void loadAttendance(); }, []);

  const hasCheckedIn  = Boolean(todayAttendance?.checkInAt);
  const hasCheckedOut = Boolean(todayAttendance?.checkOutAt);

  const statusBadge = (status: string) => {
    const map: Record<string, string> = {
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
      <span className={`badge ${map[status] ?? 'badge-muted'}`}>
        {labels[status] ?? status}
      </span>
    );
  };

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Kehadiran Saya</h1>
        <p className="page-subtitle">Catat kehadiran harian dan filter riwayat berdasarkan tanggal</p>
      </div>

      {/* Alert messages */}
      {error   && <div className="alert alert-error"  role="alert"><span>⚠️</span>{error}</div>}
      {success && <div className="alert alert-success" role="status"><span>✅</span>{success}</div>}

      {/* Stat summary */}
      <div className="stat-grid">
        <div className="stat-card" style={{ animationDelay: '0ms' }}>
          <div className="stat-icon indigo">📋</div>
          <div>
            <div className="stat-value">{history.length}</div>
            <div className="stat-label">Total Hari Tercatat</div>
          </div>
        </div>
        <div className="stat-card" style={{ animationDelay: '60ms' }}>
          <div className="stat-icon success">✅</div>
          <div>
            <div className="stat-value">
              {history.filter((h) => h.status === 'PRESENT').length}
            </div>
            <div className="stat-label">Hadir Tepat Waktu</div>
          </div>
        </div>
        <div className="stat-card" style={{ animationDelay: '120ms' }}>
          <div className="stat-icon warning">⏰</div>
          <div>
            <div className="stat-value">
              {history.filter((h) => h.status === 'LATE').length}
            </div>
            <div className="stat-label">Terlambat</div>
          </div>
        </div>
        <div className="stat-card" style={{ animationDelay: '180ms' }}>
          <div className="stat-icon cyan">📅</div>
          <div>
            <div className="stat-value">
              {appliedFromDate} – {appliedToDate}
            </div>
            <div className="stat-label">Rentang Tanggal</div>
          </div>
        </div>
      </div>

      {/* Today's Card */}
      <div className="today-card">
        <div className="today-card-header">
          <div>
            <h2 style={{ fontSize: 18, marginBottom: 4 }}>Kehadiran Hari Ini</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
              {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          {todayAttendance?.status
            ? statusBadge(todayAttendance.status)
            : <span className="badge badge-muted">Belum Absen</span>
          }
        </div>

        <div className="today-time-grid">
          <div className="time-item">
            <div className="time-item-label">Check-In</div>
            <div className="time-item-value" style={{ color: 'var(--success)' }}>
              {fmtTime(todayAttendance?.checkInAt ?? null)}
            </div>
          </div>
          <div className="time-item">
            <div className="time-item-label">Check-Out</div>
            <div className="time-item-value" style={{ color: 'var(--cyan)' }}>
              {fmtTime(todayAttendance?.checkOutAt ?? null)}
            </div>
          </div>
          <div className="time-item">
            <div className="time-item-label">Status</div>
            <div className="time-item-value" style={{ fontSize: 15 }}>
              {todayAttendance?.status
                ? { PRESENT: 'Hadir', LATE: 'Terlambat', ABSENT: 'Absen' }[todayAttendance.status] ?? todayAttendance.status
                : '—'}
            </div>
          </div>
        </div>

        <div className="today-actions">
          <button
            id="check-in-btn"
            className="btn btn-primary"
            onClick={handleCheckIn}
            disabled={loading || hasCheckedIn}
          >
            {loading ? <span className="spinner" /> : '🟢'}
            Check In
          </button>
          <button
            id="check-out-btn"
            className="btn btn-secondary"
            onClick={handleCheckOut}
            disabled={loading || !hasCheckedIn || hasCheckedOut}
          >
            {loading ? <span className="spinner" /> : '🔴'}
            Check Out
          </button>
        </div>
      </div>

      {/* History Table */}
      <div className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 12 }}>
          <h2 className="card-title">📅 Riwayat Kehadiran</h2>
          {loading && <span className="badge badge-info"><span className="spinner" style={{ borderTopColor: 'var(--accent-light)', borderColor: 'var(--accent-bg)' }} /> Memuat...</span>}
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', flexWrap: 'wrap', gap: 12, marginBottom: 20 }}>
          <div className="form-group" style={{ minWidth: 160, marginBottom: 0 }}>
            <label className="form-label" htmlFor="attendance-from">From</label>
            <input
              id="attendance-from"
              type="date"
              className="input-field"
              value={fromDate}
              onChange={(event) => setFromDate(event.target.value)}
            />
          </div>
          <div className="form-group" style={{ minWidth: 160, marginBottom: 0 }}>
            <label className="form-label" htmlFor="attendance-to">To</label>
            <input
              id="attendance-to"
              type="date"
              className="input-field"
              value={toDate}
              onChange={(event) => setToDate(event.target.value)}
            />
          </div>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => void loadAttendance(fromDate, toDate)}
            disabled={loading}
          >
            Terapkan Filter
          </button>
        </div>

        <div className="table-wrapper">
          <table className="table-hris">
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Check-In</th>
                <th>Check-Out</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.id}>
                  <td>{fmtDate(item.attendanceDate)}</td>
                  <td style={{ color: 'var(--success)' }}>{fmtTime(item.checkInAt)}</td>
                  <td style={{ color: 'var(--cyan)' }}>{fmtTime(item.checkOutAt)}</td>
                  <td>{statusBadge(item.status)}</td>
                </tr>
              ))}
              {!loading && history.length === 0 && (
                <tr>
                  <td colSpan={4} className="table-empty">
                    <div>📭</div>
                    <p>Tidak ada data kehadiran pada rentang tanggal ini</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AttendancePage;
