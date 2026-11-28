import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  getMyProfile,
  updateMyProfile,
  updateMyPassword,
  uploadProfilePhoto,
  type EmployeeProfile,
} from '../services/profile.service';

const API_URL = 'http://localhost:3001';

export default function ProfilePage() {
  const [profile, setProfile]                 = useState<EmployeeProfile | null>(null);
  const [phoneNumber, setPhoneNumber]         = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword]         = useState('');
  const [loading, setLoading]                 = useState(true);
  const [savingProfile, setSavingProfile]     = useState(false);
  const [savingPassword, setSavingPassword]   = useState(false);
  const [message, setMessage]                 = useState('');
  const [error, setError]                     = useState('');

  useEffect(() => { loadProfile(); }, []);

  async function loadProfile() {
    try {
      setLoading(true);
      const result = await getMyProfile();
      setProfile(result);
      setPhoneNumber(result.phoneNumber ?? '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat profil');
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProfile(event: FormEvent) {
    event.preventDefault();
    try {
      setSavingProfile(true);
      setMessage('');
      setError('');
      const result = await updateMyProfile({ phoneNumber });
      setProfile((prev) => prev ? { ...prev, ...result } : prev);
      setMessage('Profil berhasil diperbarui ✅');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui profil');
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleUpdatePassword(event: FormEvent) {
    event.preventDefault();
    try {
      setSavingPassword(true);
      setMessage('');
      setError('');
      await updateMyPassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Password berhasil diperbarui ✅');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memperbarui password');
    } finally {
      setSavingPassword(false);
    }
  }

  async function handlePhotoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setMessage('');
      setError('');
      const result = await uploadProfilePhoto(file);
      setProfile((prev) => prev ? { ...prev, ...result } : prev);
      setMessage('Foto profil berhasil diperbarui ✅');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah foto');
    } finally {
      event.target.value = '';
    }
  }

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 300 }}>
        <div>
          <div className="spinner" style={{ width: 36, height: 36, borderWidth: 3, borderTopColor: 'var(--accent)', borderColor: 'var(--accent-bg)', margin: '0 auto 12px' }} />
          <p style={{ color: 'var(--text-muted)', textAlign: 'center', fontSize: 14 }}>Memuat profil...</p>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="alert alert-error"><span>⚠️</span>{error || 'Profil tidak ditemukan'}</div>
    );
  }

  const photoSrc = profile.photoUrl ? `${API_URL}${profile.photoUrl}` : null;
  const initials = profile.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div>
      {/* Page Header */}
      <div className="page-header">
        <h1 className="page-title">Profil Saya</h1>
        <p className="page-subtitle">Kelola informasi personal dan keamanan akun Anda</p>
      </div>

      {message && <div className="alert alert-success"><span>✅</span>{message}</div>}
      {error   && <div className="alert alert-error"  ><span>⚠️</span>{error}</div>}

      {/* Personal Info Card */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">👤 Informasi Personal</h2>
        </div>

        {/* Avatar + name */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24 }}>
          {photoSrc ? (
            <img src={photoSrc} alt="Foto profil" className="avatar" />
          ) : (
            <div className="avatar-placeholder">{initials}</div>
          )}
          <div>
            <div style={{ fontWeight: 700, fontSize: 18, color: 'var(--text-primary)' }}>
              {profile.name}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 10 }}>
              {profile.position}
            </div>
            <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
              📷 Ganti Foto
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                style={{ display: 'none' }}
                id="photo-upload"
              />
            </label>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label className="form-label" htmlFor="field-name">Nama Lengkap</label>
              <input
                id="field-name"
                className="input-field"
                value={profile.name}
                disabled
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="field-email">Email Perusahaan</label>
              <input
                id="field-email"
                className="input-field"
                value={profile.email}
                disabled
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="field-position">Jabatan</label>
              <input
                id="field-position"
                className="input-field"
                value={profile.position}
                disabled
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="field-phone">Nomor HP</label>
              <input
                id="field-phone"
                className="input-field"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Masukkan nomor HP"
              />
            </div>
          </div>

          <button
            id="save-profile-btn"
            type="submit"
            className="btn btn-primary"
            disabled={savingProfile}
          >
            {savingProfile ? <><span className="spinner" /> Menyimpan...</> : '💾 Simpan Perubahan'}
          </button>
        </form>
      </div>

      {/* Change Password Card */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">🔒 Ubah Password</h2>
        </div>

        <form onSubmit={handleUpdatePassword}>
          <div className="form-group">
            <label className="form-label" htmlFor="current-password">Password Saat Ini</label>
            <input
              id="current-password"
              type="password"
              className="input-field"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Masukkan password saat ini"
              required
              style={{ maxWidth: 400 }}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="new-password">Password Baru</label>
            <input
              id="new-password"
              type="password"
              className="input-field"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Minimal 8 karakter"
              minLength={8}
              required
              style={{ maxWidth: 400 }}
            />
          </div>

          <button
            id="update-password-btn"
            type="submit"
            className="btn btn-primary"
            disabled={savingPassword}
          >
            {savingPassword ? <><span className="spinner" /> Memperbarui...</> : '🔑 Perbarui Password'}
          </button>
        </form>
      </div>
    </div>
  );
}