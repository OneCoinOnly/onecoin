import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Archive } from '../types';

export function ArchiveSection() {
  const [archives, setArchives] = useState<Archive[]>([]);

  useEffect(() => {
    const fetchArchives = async () => {
      const { data } = await supabase
        .from('backroom_archives')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20);

      if (data) {
        setArchives(data);
      }
    };

    fetchArchives();

    const channel = supabase
      .channel('archives-changes')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'backroom_archives' },
        (payload) => {
          setArchives(prev => [payload.new as Archive, ...prev].slice(0, 20));
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const formatTimestamp = (dateStr: string) => {
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const getColorClass = (index: number) => {
    const colors = ['cyan', 'magenta', 'yellow', 'green', 'orange', 'purple', 'blue', 'red'];
    return `archive-color-${colors[index % colors.length]}`;
  };

  return (
    <div className="panel">
      <div className="panel-header archive-header">
        <span className="panel-title">Archives</span>
        <span className="panel-badge">{archives.length} saved</span>
      </div>
      <div className="panel-body" style={{ padding: 0 }}>
        <div className="archive-list">
          {archives.length === 0 && (
            <div className="archive-empty">
              No archived transmissions yet
            </div>
          )}
          {archives.map((archive, index) => (
            <div key={archive.id} className={`archive-entry ${getColorClass(index)}`}>
              <div className="archive-meta">
                <span className="archive-tag">{archive.hash}</span>
                <span className="archive-tag">Depth {archive.depth_level}</span>
                <span className="archive-tag">{formatTimestamp(archive.created_at)}</span>
              </div>
              <div className="archive-text">{archive.content}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
