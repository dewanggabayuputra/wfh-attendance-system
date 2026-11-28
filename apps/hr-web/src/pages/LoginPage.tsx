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
          <div className="login-logo">🛡️</div>
          <h1 className="login-heading">HR Admin Portal</h1>
          <p className="login-desc">
            Panel administrasi SDM untuk mengelola karyawan, memantau kehadiran, dan menerima notifikasi perubahan data.
          </p>
          <div className="login-features">
            {[
              'Manajemen data karyawan lengkap',
              'Monitoring kehadiran seluruh tim',
              'Notifikasi pembaruan profil real-time',
              'Aktifasi & deaktivasi akun karyawan',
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
          <div className="login-hr-badge">
            🛡️ HR Admin Access
          </div>
          <h2 className="login-form-title">Admin Sign In</h2>
          <p className="login-form-subtitle">
            Masuk dengan akun HR Administrator Anda
          </p>

          {error && (
            <div className="alert alert-error" role="alert">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label className="form-label" htmlFor="hr-email">
                Email Admin
              </label>
              <input
                id="hr-email"
                type="email"
                className="input-field"
                placeholder="admin@perusahaan.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                autoComplete="email"
                autoFocus
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="hr-password">
                Password
              </label>
              <div style={{ position: 'relative' }}>
                <input
                  id="hr-password"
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
              id="hr-login-btn"
              type="submit"
              className="btn btn-primary btn-full btn-lg"
              disabled={loading}
              style={{ marginTop: 8 }}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Memverifikasi...
                </>
              ) : (
                'Masuk sebagai Admin'
              )}
            </button>
          </form>

          <p className="login-footer-text">
            © 2024 WorkFlow HRIS · HR Admin Portal · Akses terbatas
          </p>
        </div>
      </div>
    </div>
  );
}
