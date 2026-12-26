import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    // Log safely without crashing the entire WebView shell
    console.error('App error boundary caught:', error?.message || error);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.hash = '#/';
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            background: '#0D223D',
            color: '#FFFFFF',
            textAlign: 'center',
            gap: '14px',
          }}
        >
          <img src="./icon-192.png" alt="JJ Trip Under Budget" style={{ width: 72, height: 72, borderRadius: 18 }} />
          <h1 style={{ color: '#FFFFFF', fontSize: '1.5rem' }}>Something went wrong</h1>
          <p style={{ maxWidth: 360, color: 'rgba(255,255,255,0.82)', fontSize: '0.94rem' }}>
            We hit an unexpected issue. Your saved destinations and trips are safe on this device.
          </p>
          <button type="button" className="btn btn-primary" onClick={this.handleReload}>
            Restart App
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
