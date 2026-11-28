import { useState, type FormEvent } from 'react';
import { login, saveToken } from '../services/auth.service';

interface LoginPageProps {
  onLogin: () => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await login({ email, password });
      saveToken(result.accessToken);
      onLogin();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-page">
      {/* Left — Branding Panel */}
      <div className="login-left">
        <div className="login-left-grid" />
        <div className="login-left-content">
          <div className="login-logo">🏢</div>
          <h1 className="login-heading">WorkFlow HRIS</h1>
          <p className="login-desc">
            Sistem informasi SDM terpadu untuk mencatat kehadiran, mengelola profil, dan memantau produktivitas kerja.
          </p>
          <div className="login-features">
            {[
              'Absensi check-in & check-out real-time',
              'Riwayat kehadiran bulanan lengkap',
              'Profil & data pribadi karyawan',
              'Notifikasi dan pembaruan instan',
            ].map((f) => (
              <div key={f} className="login-feature-item">
                <span className="login-feature-dot" />
                {f}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right — Login Form */}
      <div className="login-right">
        <div className="login-form-card">
          <h2 className="login-form-title">Selamat datang 👋</h2>
          <p className="login-form-subtitle">
            Masuk ke akun karyawan Anda untuk melanjutkan
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="emp-email">
                Email Karyawan
              </label>
              <input
                id="emp-email"
                type="email"
                className="input-field"
                placeholder="nama@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="emp-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="emp-password"
                  type={showPassword ? 'text' : 'password'}
                  className="input-field"
                  placeholder="Masukkan password Anda"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  style={{ paddingRight: 44 }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: 'absolute',
                    right: 12,
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: 'var(--text-muted)',
                    fontSize: 16,
                    padding: 0,
                    display: 'flex',
                    alignItems: 'center',
                  }}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                >
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button
              id="emp-login-btn"
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 8 }}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Memproses...
                </>
              ) : (
                'Masuk'
              )}
            </button>
          </form>

          <p className="login-footer-text">
            © 2024 WorkFlow HRIS · Employee Portal
          </p>
        </div>
      </div>
    </div>
  );
}
