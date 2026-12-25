import React, { useEffect, useState } from 'react';
import { hideNativeSplash } from '../utils/native';

export default function SplashScreen() {
  const [hidden, setHidden] = useState(false);
  const [removed, setRemoved] = useState(false);

  useEffect(() => {
    hideNativeSplash();
    const t1 = setTimeout(() => setHidden(true), 650);
    const t2 = setTimeout(() => setRemoved(true), 1080);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (removed) return null;

  return (
    <div className={`app-splash ${hidden ? 'hidden' : ''}`} aria-hidden="true">
      <img src="./icon-192.png" alt="" className="app-splash-icon" />
      <div style={{ textAlign: 'center' }}>
        <div className="app-splash-title">JJ Trip Under Budget</div>
        <div className="app-splash-sub">Explore More • Spend Less</div>
      </div>
      <div className="app-splash-bar">
        <span />
      </div>
    </div>
  );
}
