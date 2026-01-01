import { useLiveFeed } from '../hooks/useLiveFeed';
import { colorizeText } from '../utils/colorizeText';

interface BackroomsTerminalProps {
  isActive: boolean;
  depthLevel: number;
}

export function BackroomsTerminal({ isActive, depthLevel }: BackroomsTerminalProps) {
  const { displayedText, isTyping, terminalRef } = useLiveFeed({ depthLevel });

  const getStatusText = () => {
    if (isTyping) return 'RECEIVING';
    if (isActive) return 'LISTENING';
    return 'OFFLINE';
  };

  return (
    <div className="panel backrooms-panel">
      <div className="panel-header">
        <span className="panel-title">BACKROOMS FEED</span>
        <div className="panel-header-actions">
          <span className={`panel-badge ${isTyping ? 'receiving' : ''}`}>{getStatusText()}</span>
        </div>
      </div>
      <div className="panel-body">
        <div className="terminal backrooms-terminal" ref={terminalRef}>
          <div className="terminal-content">
            {colorizeText(displayedText)}
          </div>
          {(isTyping || isActive) && <span className="cursor blink">_</span>}
        </div>
      </div>
    </div>
  );
}
