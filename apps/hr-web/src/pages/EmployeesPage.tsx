import { useEffect, useState, type FormEvent } from 'react';
import {
  employeeRequest,
  type Employee,
} from '../services/employee.service';

const emptyForm = {
  name: '',
  email: '',
  password: '',
  position: '',
  phoneNumber: '',
};

function EmployeesPage() {
  const [employees, setEmployees]   = useState<Employee[]>([]);
  const [form, setForm]             = useState(emptyForm);
  const [editingId, setEditingId]   = useState<string | null>(null);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [showForm, setShowForm]     = useState(false);

  async function loadEmployees() {
    setLoading(true);
    setError('');
    try {
      const result = await employeeRequest('/admin/employees?page=1&limit=100');
      setEmployees(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat data karyawan');
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function startEdit(employee: Employee) {
    setEditingId(employee.id);
    setForm({
      name: employee.name,
      email: employee.email,
      password: '',
      position: employee.position,
      phoneNumber: employee.phoneNumber ?? '',
    });
    setError('');
    setSuccess('');
    setShowForm(true);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        const { password, ...updatePayload } = form;
        await employeeRequest(`/admin/employees/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(updatePayload),
        });
        setSuccess('Data karyawan berhasil diperbarui ✅');
      } else {
        await employeeRequest('/admin/employees', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setSuccess('Karyawan baru berhasil ditambahkan ✅');
      }
      resetForm();
      await loadEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan data');
    } finally {
      setLoading(false);
    }
  }

  async function toggleActive(employee: Employee) {
    setError('');
    setSuccess('');
    try {
      await employeeRequest(`/admin/employees/${employee.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isActive: !employee.isActive }),
      });
      setSuccess(`Status ${employee.name} berhasil diperbarui`);
      await loadEmployees();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengubah status');
    }
  }

  useEffect(() => { void loadEmployees(); }, []);

  const activeCount   = employees.filter((e) => e.isActive).length;
  const inactiveCount = employees.length - activeCount;

  return (
    <div>
      {/* Page Header */}
      <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
        <div>
          <h1 className="page-title">Manajemen Karyawan</h1>
          <p className="page-subtitle">Kelola data, status, dan akun seluruh karyawan</p>
        </div>
        <button
          id="add-employee-btn"
          className="btn btn-primary"
          onClick={() => { resetForm(); setShowForm(true); }}
          style={{ marginTop: 4 }}
        >
          ➕ Tambah Karyawan
        </button>
      </div>

      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div>
            <div className="stat-value">{employees.length}</div>
            <div className="stat-label">Total Karyawan</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon success">✅</div>
          <div>
            <div className="stat-value">{activeCount}</div>
            <div className="stat-label">Karyawan Aktif</div>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon warning">⏸️</div>
          <div>
            <div className="stat-value">{inactiveCount}</div>
            <div className="stat-label">Tidak Aktif</div>
          </div>
        </div>
      </div>

      {/* Alert messages */}
      {error   && <div className="alert alert-error"  ><span>⚠️</span>{error}</div>}
      {success && <div className="alert alert-success"><span>✅</span>{success}</div>}

      {/* Add / Edit Form */}
      {showForm && (
        <div className="card" style={{ borderColor: 'var(--accent-border)' }}>
          <div className="card-header">
            <h2 className="card-title">
              {editingId ? '✏️ Edit Karyawan' : '➕ Tambah Karyawan Baru'}
            </h2>
            <button className="btn btn-secondary btn-sm" onClick={resetForm}>
              Batal
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="emp-name">Nama Lengkap</label>
                <input
                  id="emp-name"
                  name="name"
                  className="input-field"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Nama karyawan"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="emp-email">Email Perusahaan</label>
                <input
                  id="emp-email"
                  name="email"
                  type="email"
                  className="input-field"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@perusahaan.com"
                  required
                />
              </div>
              {!editingId && (
                <div className="form-group">
                  <label className="form-label" htmlFor="emp-password">Password Awal</label>
                  <input
                    id="emp-password"
                    name="password"
                    type="password"
                    className="input-field"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Minimal 8 karakter"
                    minLength={8}
                    required
                  />
                </div>
              )}
              <div className="form-group">
                <label className="form-label" htmlFor="emp-position">Jabatan</label>
                <input
                  id="emp-position"
                  name="position"
                  className="input-field"
                  value={form.position}
                  onChange={handleChange}
                  placeholder="Contoh: Software Engineer"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="emp-phone">Nomor HP</label>
                <input
                  id="emp-phone"
                  name="phoneNumber"
                  className="input-field"
                  value={form.phoneNumber}
                  onChange={handleChange}
                  placeholder="Opsional"
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button
                id="submit-employee-btn"
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading
                  ? <><span className="spinner" /> Menyimpan...</>
                  : editingId ? '💾 Perbarui Karyawan' : '➕ Buat Akun Karyawan'}
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Batal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Employee Table */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">👥 Daftar Karyawan</h2>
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
                <th>Jabatan</th>
                <th>No. HP</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((emp) => (
                <tr key={emp.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%',
                        background: 'var(--accent-bg)', border: '1px solid var(--accent-border)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, fontWeight: 700, color: 'var(--accent-light)',
                        flexShrink: 0,
                      }}>
                        {emp.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <span style={{ fontWeight: 600 }}>{emp.name}</span>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-secondary)' }}>{emp.email}</td>
                  <td>{emp.position}</td>
                  <td style={{ color: 'var(--text-secondary)' }}>{emp.phoneNumber ?? '—'}</td>
                  <td>
                    <span className={`badge ${emp.isActive ? 'badge-success' : 'badge-muted'}`}>
                      {emp.isActive ? '● Aktif' : '○ Nonaktif'}
                    </span>
                  </td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => startEdit(emp)}
                      >
                        ✏️ Edit
                      </button>
                      <button
                        className={`btn btn-sm ${emp.isActive ? 'btn-danger' : 'btn-warning'}`}
                        onClick={() => void toggleActive(emp)}
                      >
                        {emp.isActive ? '⏸ Nonaktifkan' : '▶ Aktifkan'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && employees.length === 0 && (
                <tr>
                  <td colSpan={6} className="table-empty">
                    <div className="table-empty-icon">👥</div>
                    <p>Belum ada data karyawan</p>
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

export default EmployeesPage;
