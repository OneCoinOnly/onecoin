export interface Archive {
  id: string;
  hash: string;
  content: string;
  depth_level: number;
  created_at: string;
}

export interface ObserverSession {
  id: string;
  session_id: string;
  last_seen: string;
  created_at: string;
}

export interface Announcement {
  id: string;
  content: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export type SystemState = 'idle' | 'running' | 'suspended';

export interface BackroomEntry {
  id: string;
  content: string;
  timestamp: number;
}
