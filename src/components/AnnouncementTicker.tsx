import { useEffect, useState, useRef } from 'react';
import { supabase } from '../lib/supabase';
import type { Announcement } from '../types';

export function AnnouncementTicker() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const tickerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (data) {
        setAnnouncements(data);
      }
    };

    fetchAnnouncements();

    const channel = supabase
      .channel('announcements-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'announcements' },
        () => {
          fetchAnnouncements();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const tickerText = announcements.map(a => a.content).join('  ///  ');
  const displayText = tickerText ? `${tickerText}  ///  ` : 'Loading transmissions...  ///  ';

  return (
    <div>
      <div className="ticker-container" ref={tickerRef}>
        <div className="ticker-wrapper">
          <div className="ticker-content" ref={contentRef}>
            <span className="ticker-text">{displayText}</span>
            <span className="ticker-text">{displayText}</span>
            <span className="ticker-text">{displayText}</span>
            <span className="ticker-text">{displayText}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
