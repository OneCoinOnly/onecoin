import { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, generateSessionId } from '../lib/supabase';

const HEARTBEAT_INTERVAL = 10000;
const ACTIVE_THRESHOLD = 30000;

export const useObservers = () => {
  const [count, setCount] = useState(0);
  const sessionIdRef = useRef<string>(generateSessionId());
  const heartbeatRef = useRef<number | null>(null);

  const updatePresence = useCallback(async () => {
    const sessionId = sessionIdRef.current;

    await supabase
      .from('observer_sessions')
      .upsert(
        { session_id: sessionId, last_seen: new Date().toISOString() },
        { onConflict: 'session_id' }
      );
  }, []);

  const fetchCount = useCallback(async () => {
    const cutoff = new Date(Date.now() - ACTIVE_THRESHOLD).toISOString();

    const { count: activeCount } = await supabase
      .from('observer_sessions')
      .select('*', { count: 'exact', head: true })
      .gte('last_seen', cutoff);

    setCount(activeCount || 0);
  }, []);

  const cleanup = useCallback(async () => {
    const cutoff = new Date(Date.now() - ACTIVE_THRESHOLD * 2).toISOString();
    await supabase
      .from('observer_sessions')
      .delete()
      .lt('last_seen', cutoff);
  }, []);

  useEffect(() => {
    updatePresence();
    fetchCount();

    heartbeatRef.current = window.setInterval(() => {
      updatePresence();
      fetchCount();
      cleanup();
    }, HEARTBEAT_INTERVAL);

    const handleUnload = async () => {
      await supabase
        .from('observer_sessions')
        .delete()
        .eq('session_id', sessionIdRef.current);
    };

    window.addEventListener('beforeunload', handleUnload);

    return () => {
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
      }
      window.removeEventListener('beforeunload', handleUnload);
      handleUnload();
    };
  }, [updatePresence, fetchCount, cleanup]);

  return { count };
};
