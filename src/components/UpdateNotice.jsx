import React, { useState } from 'react';
import { Download, X, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function UpdateNotice() {
  const { updateAvailable, updateMandatory, appVersionInfo } = useApp();
  const [dismissed, setDismissed] = useState(false);

  if (!updateAvailable || (dismissed && !updateMandatory)) return null;

  const targetUrl =
    appVersionInfo?.playStoreUrl ||
    'https://play.google.com/store/apps/details?id=com.jjtripunderbudget.app';

  return (
    <div
      style={{
        position: 'fixed',
        inset: updateMandatory ? 0 : 'auto 16px calc(var(--bottom-nav-height) + var(--sab) + 16px) 16px',
        zIndex: 9990,
        background: updateMandatory ? 'rgba(7,17,32,0.82)' : 'transparent',
        display: 'flex',
        alignItems: updateMandatory ? 'center' : 'flex-end',
        justifyContent: 'center',
        padding: updateMandatory ? 18 : 0,
        pointerEvents: updateMandatory ? 'auto' : 'none',
      }}
    >
      <div
        className="card"
        style={{
          maxWidth: 420,
          width: '100%',
          padding: '16px 18px',
          borderRadius: 18,
          border: `1.5px solid ${updateMandatory ? 'var(--danger)' : 'var(--orange)'}`,
          boxShadow: 'var(--shadow-lg)',
          pointerEvents: 'auto',
          display: 'grid',
          gap: 10,
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700, color: 'var(--navy)' }}>
            <AlertCircle size={18} color={updateMandatory ? 'var(--danger)' : 'var(--orange)'} />
            <span>
              {updateMandatory ? 'Update Required' : `Update Available (v${appVersionInfo?.latestVersion})`}
            </span>
          </div>
          {!updateMandatory && (
            <button
              type="button"
              onClick={() => setDismissed(true)}
              aria-label="Dismiss update notice"
              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
            >
              <X size={16} />
            </button>
          )}
        </div>
        <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', margin: 0 }}>
          {appVersionInfo?.updateMessage || 'A newer version of TRUNDET is available with improvements and fixes.'}
        </p>
        <a
          href={targetUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-primary btn-sm"
          style={{ width: '100%' }}
        >
          <Download size={15} />
          Update Now
        </a>
      </div>
    </div>
  );
}
