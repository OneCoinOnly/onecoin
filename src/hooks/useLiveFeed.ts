import { useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useTypingAnimation } from './useTypingAnimation';

interface UseLiveFeedProps {
  depthLevel: number;
}

export const useLiveFeed = ({ depthLevel }: UseLiveFeedProps) => {
  const terminalRef = useRef<HTMLDivElement>(null);
  const lastResetRef = useRef<string | null>(null);

  const handleTypingComplete = useCallback(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, []);

  const { displayedText, isTyping, addToQueue, clear } = useTypingAnimation({
    speed: 18,
    onComplete: handleTypingComplete,
  });

  useEffect(() => {
    const fetchInitialContent = async () => {
      console.log('Fetching initial content for depth:', depthLevel);
      const { data: systemState } = await supabase
        .from('system_state')
        .select('last_reset_at')
        .eq('id', 1)
        .maybeSingle();

      console.log('System state:', systemState);

      if (systemState?.last_reset_at) {
        lastResetRef.current = systemState.last_reset_at;

        const { data: archives, error } = await supabase
          .from('backroom_archives')
          .select('content, created_at')
          .gte('created_at', systemState.last_reset_at)
          .eq('depth_level', depthLevel)
          .order('created_at', { ascending: true });

        console.log('Archives fetched:', archives?.length, 'Error:', error);

        if (archives && archives.length > 0) {
          console.log('Adding', archives.length, 'archives to queue');
          archives.forEach((archive) => {
            addToQueue(archive.content);
          });
        }
      }
    };

    fetchInitialContent();
  }, [depthLevel, addToQueue]);

  useEffect(() => {
    console.log('Setting up realtime subscription for depth:', depthLevel);
    const channel = supabase
      .channel('backroom_feed')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'backroom_archives',
          filter: `depth_level=eq.${depthLevel}`,
        },
        (payload) => {
          console.log('Received new archive entry:', payload);
          const newEntry = payload.new as { content: string; created_at: string };
          addToQueue(newEntry.content);
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'system_state',
        },
        (payload) => {
          console.log('System state updated:', payload);
          const data = payload.new as { last_reset_at: string };
          if (data.last_reset_at !== lastResetRef.current) {
            lastResetRef.current = data.last_reset_at;
            clear();
          }
        }
      )
      .subscribe((status) => {
        console.log('Realtime subscription status:', status);
      });

    return () => {
      console.log('Removing realtime channel');
      supabase.removeChannel(channel);
    };
  }, [depthLevel, addToQueue, clear]);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [displayedText]);

  return {
    displayedText,
    isTyping,
    terminalRef,
  };
};
