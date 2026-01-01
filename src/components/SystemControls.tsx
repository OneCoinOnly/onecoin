import { useState } from 'react';
import type { SystemState } from '../types';

interface SystemControlsProps {
  state: SystemState;
  onEnter: () => void;
  onReset: () => void;
}

const ADMIN_CODE = 'youaretheonlyone';

export function SystemControls({ state, onEnter, onReset }: SystemControlsProps) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminPrompt, setShowAdminPrompt] = useState(false);
  const [adminInput, setAdminInput] = useState('');
  const [error, setError] = useState('');
  const [pendingAction, setPendingAction] = useState<(() => void) | null>(null);

  const canStart = state === 'idle';
  const isRunning = state === 'running';

  const handleActionClick = (action: () => void, requiresAuth: boolean = false) => {
    if (!requiresAuth || isAdmin) {
      action();
    } else {
      setPendingAction(() => action);
      setShowAdminPrompt(true);
    }
  };

  const handleAdminSubmit = () => {
    if (adminInput === ADMIN_CODE) {
      setIsAdmin(true);
      setShowAdminPrompt(false);
      setAdminInput('');
      setError('');
      if (pendingAction) {
        pendingAction();
        setPendingAction(null);
      }
    } else {
      setError('Invalid code');
      setAdminInput('');
    }
  };

  const handleCancel = () => {
    setShowAdminPrompt(false);
    setAdminInput('');
    setError('');
    setPendingAction(null);
  };

  const handleLogout = () => {
    setIsAdmin(false);
    setError('');
  };

  return (
    <div className="panel" style={{ position: 'relative' }}>
      <div className="panel-header">
        <span className="panel-title">Controls</span>
        {isAdmin && (
          <button
            onClick={handleLogout}
            style={{
              padding: '4px 8px',
              background: 'transparent',
              border: '1px solid #555',
              color: '#888',
              fontSize: '10px',
              fontFamily: 'inherit',
              cursor: 'pointer',
            }}
          >
            LOGOUT
          </button>
        )}
      </div>

      {showAdminPrompt && (
        <div style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: '#1a1a1a',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          zIndex: 10,
        }}>
          <div style={{
            marginBottom: '16px',
            fontSize: '11px',
            color: '#999',
            letterSpacing: '1px',
            textTransform: 'uppercase',
          }}>
            ENTER ADMIN CODE
          </div>
          <input
            type="password"
            value={adminInput}
            onChange={(e) => setAdminInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleAdminSubmit();
              if (e.key === 'Escape') handleCancel();
            }}
            placeholder="Enter code..."
            style={{
              width: '100%',
              maxWidth: '200px',
              padding: '10px 12px',
              background: '#1a1a1a',
              border: '1px solid #444',
              color: '#ccc',
              fontFamily: 'inherit',
              fontSize: '12px',
              marginBottom: '8px',
              outline: 'none',
              textAlign: 'center',
            }}
          />
          {error && (
            <div style={{ fontSize: '11px', color: '#cc6666', marginBottom: '8px' }}>{error}</div>
          )}
          <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
            <button
              onClick={handleAdminSubmit}
              style={{
                padding: '8px 20px',
                background: '#2a2a2a',
                color: '#ccc',
                border: '1px solid #444',
                fontFamily: 'inherit',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              Submit
            </button>
            <button
              onClick={handleCancel}
              style={{
                padding: '8px 16px',
                background: '#1a1a1a',
                color: '#888',
                border: '1px solid #444',
                fontFamily: 'inherit',
                fontSize: '11px',
                cursor: 'pointer',
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="controls">
        <button
          className="control-btn primary"
          onClick={() => !isRunning && handleActionClick(onEnter, true)}
          style={{
            opacity: isRunning ? 0.5 : 1,
            cursor: 'pointer',
            pointerEvents: isRunning ? 'none' : 'auto',
          }}
        >
          <span className="control-btn-label">Start Feed</span>
          <span className="control-btn-hint">Begin receiving transmissions</span>
        </button>
        <button className="control-btn" onClick={() => handleActionClick(onReset, true)}>
          <span className="control-btn-label">Reset</span>
          <span className="control-btn-hint">Clear feed and increase depth</span>
        </button>
      </div>
    </div>
  );
}
