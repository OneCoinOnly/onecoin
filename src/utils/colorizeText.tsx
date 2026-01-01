export const colorizeText = (text: string): React.ReactNode => {
  const lines = text.split('\n');

  return lines.map((line, lineIndex) => {
    const segments: React.ReactNode[] = [];
    let currentIndex = 0;

    const patterns = [
      { regex: /\[DEPTH_[^\]]+\]/g, color: '#ff6b6b' },
      { regex: /\[ARCHIVE\]/g, color: '#4ecdc4' },
      { regex: /\[TRACE\]/g, color: '#95e1d3' },
      { regex: /\[TRANSMISSION_DECAY\]\/+/g, color: '#f38181' },
      { regex: /\[SIGNAL_[^\]]+\]/g, color: '#ffd93d' },
      { regex: /\[CONVICTION_METER\]/g, color: '#a8e6cf' },
      { regex: />>entity_\w+:/g, color: '#c7ceea' },
      { regex: /0x[a-fA-F0-9]+\.{3}[a-zA-Z]+/g, color: '#ff8b94' },
      { regex: /addr:/g, color: '#ffd3b6' },
      { regex: /status:/g, color: '#ffaaa5' },
      { regex: /ONE=ONE/g, color: '#ffffff' },
      { regex: /conviction_level:/g, color: '#dcedc1' },
      { regex: /[╔╗╚╝║═╭╮╯╰│─┌┐└┘├┤┬┴┼]/g, color: '#6c5ce7' },
      { regex: /[█▓▒░▄▀▌▐■□▬]/g, color: '#fd79a8' },
      { regex: /[◢◣◤◥◆◇○●◐◑▲▼►◄★☆⚠⚡⊗⊕⊘]/g, color: '#fdcb6e' },
      { regex: /[▰▱]/g, color: '#00b894' },
    ];

    const allMatches: Array<{ start: number; end: number; color: string; text: string }> = [];

    patterns.forEach(({ regex, color }) => {
      const matches = line.matchAll(regex);
      for (const match of matches) {
        if (match.index !== undefined) {
          allMatches.push({
            start: match.index,
            end: match.index + match[0].length,
            color,
            text: match[0],
          });
        }
      }
    });

    allMatches.sort((a, b) => a.start - b.start);

    const mergedMatches: Array<{ start: number; end: number; color: string; text: string }> = [];
    allMatches.forEach((match) => {
      if (mergedMatches.length === 0) {
        mergedMatches.push(match);
      } else {
        const last = mergedMatches[mergedMatches.length - 1];
        if (match.start < last.end) {
          if (match.end > last.end) {
            last.end = match.end;
            last.text = line.substring(last.start, last.end);
          }
        } else {
          mergedMatches.push(match);
        }
      }
    });

    mergedMatches.forEach((match, i) => {
      if (match.start > currentIndex) {
        segments.push(
          <span key={`${lineIndex}-text-${i}`} style={{ color: '#b0b0b0' }}>
            {line.substring(currentIndex, match.start)}
          </span>
        );
      }

      segments.push(
        <span key={`${lineIndex}-match-${i}`} style={{ color: match.color }}>
          {match.text}
        </span>
      );

      currentIndex = match.end;
    });

    if (currentIndex < line.length) {
      segments.push(
        <span key={`${lineIndex}-text-end`} style={{ color: '#b0b0b0' }}>
          {line.substring(currentIndex)}
        </span>
      );
    }

    return (
      <span key={lineIndex}>
        {segments}
        {'\n'}
      </span>
    );
  });
};
