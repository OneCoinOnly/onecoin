interface ObserverMonitorProps {
  count: number;
}

export function ObserverMonitor({ count }: ObserverMonitorProps) {
  const paddedCount = String(count).padStart(3, '0');

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="panel-title">Observers</span>
      </div>
      <div className="observer-display">
        <div className="observer-count">{paddedCount}</div>
        <div className="observer-label">Online Now</div>
      </div>
    </div>
  );
}
