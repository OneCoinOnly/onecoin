import { useState, FormEvent } from 'react';

interface AdminLoginProps {
  onLogin: () => void;
}

const ADMIN_PASSWORD = 'youaretheonlyone';

export function AdminLogin({ onLogin }: AdminLoginProps) {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      sessionStorage.setItem('admin_auth', 'true');
      onLogin();
    } else {
      setError('Access denied');
      setPassword('');
    }
  };

  return (
    <div className="admin-login-container">
      <div className="admin-login-panel">
        <div className="admin-login-header">
          <span className="admin-login-title">ADMIN ACCESS</span>
        </div>
        <form onSubmit={handleSubmit} className="admin-login-form">
          <div className="admin-login-field">
            <label className="admin-login-label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="admin-login-input"
              autoFocus
              placeholder="Enter access code"
            />
          </div>
          {error && <div className="admin-login-error">{error}</div>}
          <button type="submit" className="admin-login-btn">
            Authenticate
          </button>
        </form>
        <a href="/" className="admin-back-link">Return to main system</a>
      </div>
    </div>
  );
}
