import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import type { SystemState } from '../types';

interface SystemStateData {
  is_active: boolean;
  depth_level: number;
  last_reset_at: string;
}

export const useSystemState = () => {
  const [systemState, setSystemState] = useState<SystemState>('idle');
  const [depthLevel, setDepthLevel] = useState(1);
  const [lastResetTime, setLastResetTime] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchInitialState = async () => {
      const { data } = await supabase
        .from('system_state')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (data) {
        setSystemState(data.is_active ? 'running' : 'idle');
        setDepthLevel(data.depth_level);
        setLastResetTime(data.last_reset_at || '');
      }
      setIsLoading(false);
    };

    fetchInitialState();

    const channel = supabase
      .channel('system_state_changes')
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'system_state',
        },
        (payload) => {
          const data = payload.new as SystemStateData;
          setSystemState(data.is_active ? 'running' : 'idle');
          setDepthLevel(data.depth_level);
          setLastResetTime(data.last_reset_at || '');
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const startFeed = async () => {
    const { data, error } = await supabase
      .from('system_state')
      .update({ is_active: true })
      .eq('id', 1)
      .select();

    if (error) {
      console.error('Failed to start feed:', error);
    } else {
      console.log('Feed started successfully:', data);
    }
  };

  const resetFeed = async () => {
    try {
      const { data } = await supabase
        .from('system_state')
        .select('depth_level')
        .eq('id', 1)
        .maybeSingle();

      const newDepthLevel = (data?.depth_level || 1) + 1;
      const newResetTime = new Date().toISOString();

      const { error } = await supabase
        .from('system_state')
        .update({
          is_active: false,
          depth_level: newDepthLevel,
          last_reset_at: newResetTime,
        })
        .eq('id', 1)
        .select();

      if (error) {
        console.error('Failed to reset feed:', error);
        return false;
      }

      setSystemState('idle');
      setDepthLevel(newDepthLevel);
      setLastResetTime(newResetTime);
      return true;
    } catch (error) {
      console.error('Error resetting feed:', error);
      return false;
    }
  };

  return {
    systemState,
    depthLevel,
    lastResetTime,
    isLoading,
    startFeed,
    resetFeed,
  };
};
