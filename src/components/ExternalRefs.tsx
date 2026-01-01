import { ChevronRight } from 'lucide-react';

export function ExternalRefs() {
  return (
    <div className="panel">
      <div className="panel-header connect-header">
        <span className="panel-title">Connect</span>
      </div>
      <div className="panel-body" style={{ padding: 0 }}>
        <a
          href="https://x.com/onecointech"
          target="_blank"
          rel="noopener noreferrer"
          className="link-btn"
        >
          <div className="link-btn-content">
            <span className="link-btn-label">Twitter / X</span>
            <span className="link-btn-hint">@onecointech</span>
          </div>
          <ChevronRight size={16} className="link-btn-arrow" />
        </a>
        <a
          href="https://github.com/OneCoinOnly/onecoin"
          target="_blank"
          rel="noopener noreferrer"
          className="link-btn"
        >
          <div className="link-btn-content">
            <span className="link-btn-label">GitHub</span>
            <span className="link-btn-hint">OneCoinOnly/onecoin</span>
          </div>
          <ChevronRight size={16} className="link-btn-arrow" />
        </a>
      </div>
    </div>
  );
}
