import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import type { Announcement, Archive } from '../types';
import { Plus, Trash2, Edit2, X, Check, LogOut } from 'lucide-react';

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [archives, setArchives] = useState<Archive[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editingArchiveId, setEditingArchiveId] = useState<string | null>(null);
  const [editArchiveValue, setEditArchiveValue] = useState('');
  const [activeTab, setActiveTab] = useState<'announcements' | 'archives'>('announcements');

  useEffect(() => {
    fetchAnnouncements();
    fetchArchives();

    const announcementChannel = supabase
      .channel('admin-announcements')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'announcements' }, () => {
        fetchAnnouncements();
      })
      .subscribe();

    const archiveChannel = supabase
      .channel('admin-archives')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'backroom_archives' }, () => {
        fetchArchives();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(announcementChannel);
      supabase.removeChannel(archiveChannel);
    };
  }, []);

  const fetchAnnouncements = async () => {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('sort_order', { ascending: true });
    if (data) setAnnouncements(data);
  };

  const fetchArchives = async () => {
    const { data } = await supabase
      .from('backroom_archives')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (data) setArchives(data);
  };

  const addAnnouncement = async () => {
    if (!newAnnouncement.trim()) return;
    const maxOrder = Math.max(...announcements.map(a => a.sort_order), 0);
    const { data, error } = await supabase.from('announcements').insert({
      content: newAnnouncement.trim(),
      sort_order: maxOrder + 1,
      is_active: true
    }).select().single();
    if (!error && data) {
      setAnnouncements(prev => [...prev, data]);
    }
    setNewAnnouncement('');
  };

  const deleteAnnouncement = async (id: string) => {
    const { error } = await supabase.from('announcements').delete().eq('id', id);
    if (!error) {
      setAnnouncements(prev => prev.filter(a => a.id !== id));
    }
  };

  const toggleAnnouncement = async (id: string, currentActive: boolean) => {
    const { error } = await supabase
      .from('announcements')
      .update({ is_active: !currentActive, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (!error) {
      setAnnouncements(prev => prev.map(a =>
        a.id === id ? { ...a, is_active: !currentActive } : a
      ));
    }
  };

  const startEdit = (announcement: Announcement) => {
    setEditingId(announcement.id);
    setEditValue(announcement.content);
  };

  const saveEdit = async () => {
    if (!editingId || !editValue.trim()) return;
    const { error } = await supabase
      .from('announcements')
      .update({ content: editValue.trim(), updated_at: new Date().toISOString() })
      .eq('id', editingId);
    if (!error) {
      setAnnouncements(prev => prev.map(a =>
        a.id === editingId ? { ...a, content: editValue.trim() } : a
      ));
    }
    setEditingId(null);
    setEditValue('');
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditValue('');
  };

  const startArchiveEdit = (archive: Archive) => {
    setEditingArchiveId(archive.id);
    setEditArchiveValue(archive.content);
  };

  const saveArchiveEdit = async () => {
    if (!editingArchiveId || !editArchiveValue.trim()) return;
    const { error } = await supabase
      .from('backroom_archives')
      .update({ content: editArchiveValue.trim() })
      .eq('id', editingArchiveId);
    if (!error) {
      setArchives(prev => prev.map(a =>
        a.id === editingArchiveId ? { ...a, content: editArchiveValue.trim() } : a
      ));
    }
    setEditingArchiveId(null);
    setEditArchiveValue('');
  };

  const cancelArchiveEdit = () => {
    setEditingArchiveId(null);
    setEditArchiveValue('');
  };

  const deleteArchive = async (id: string) => {
    const { error } = await supabase.from('backroom_archives').delete().eq('id', id);
    if (!error) {
      setArchives(prev => prev.filter(a => a.id !== id));
    }
  };

  const clearAllArchives = async () => {
    if (!confirm('Are you sure you want to delete ALL archives? This cannot be undone.')) return;
    const { error } = await supabase.from('backroom_archives').delete().neq('id', '');
    if (!error) {
      setArchives([]);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('admin_auth');
    onLogout();
  };

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="admin-header-left">
          <span className="admin-title">ONECOIN ADMIN</span>
          <a href="/" className="admin-back-btn">View Site</a>
        </div>
        <button onClick={handleLogout} className="admin-logout-btn">
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>

      <div className="admin-tabs">
        <button
          className={`admin-tab ${activeTab === 'announcements' ? 'active' : ''}`}
          onClick={() => setActiveTab('announcements')}
        >
          Announcements ({announcements.length})
        </button>
        <button
          className={`admin-tab ${activeTab === 'archives' ? 'active' : ''}`}
          onClick={() => setActiveTab('archives')}
        >
          Archives ({archives.length})
        </button>
      </div>

      {activeTab === 'announcements' && (
        <div className="admin-section">
          <div className="admin-add-form">
            <input
              type="text"
              value={newAnnouncement}
              onChange={(e) => setNewAnnouncement(e.target.value)}
              placeholder="New announcement message..."
              className="admin-input"
              onKeyDown={(e) => e.key === 'Enter' && addAnnouncement()}
            />
            <button onClick={addAnnouncement} className="admin-add-btn">
              <Plus size={16} />
              <span>Add</span>
            </button>
          </div>

          <div className="admin-list">
            {announcements.map((announcement) => (
              <div
                key={announcement.id}
                className={`admin-item ${!announcement.is_active ? 'inactive' : ''}`}
              >
                {editingId === announcement.id ? (
                  <div className="admin-item-edit">
                    <input
                      type="text"
                      value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      className="admin-edit-input"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') saveEdit();
                        if (e.key === 'Escape') cancelEdit();
                      }}
                    />
                    <div className="admin-item-actions">
                      <button onClick={saveEdit} className="admin-action-btn save">
                        <Check size={14} />
                      </button>
                      <button onClick={cancelEdit} className="admin-action-btn cancel">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="admin-item-content">
                      <span className="admin-item-order">#{announcement.sort_order}</span>
                      <span className="admin-item-text">{announcement.content}</span>
                      {!announcement.is_active && (
                        <span className="admin-item-badge">Hidden</span>
                      )}
                    </div>
                    <div className="admin-item-actions">
                      <button
                        onClick={() => toggleAnnouncement(announcement.id, announcement.is_active)}
                        className={`admin-action-btn toggle ${announcement.is_active ? 'active' : ''}`}
                      >
                        {announcement.is_active ? 'Hide' : 'Show'}
                      </button>
                      <button
                        onClick={() => startEdit(announcement)}
                        className="admin-action-btn edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteAnnouncement(announcement.id)}
                        className="admin-action-btn delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {announcements.length === 0 && (
              <div className="admin-empty">No announcements yet</div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'archives' && (
        <div className="admin-section">
          <div className="admin-section-header">
            <span className="admin-section-count">{archives.length} archive{archives.length !== 1 ? 's' : ''}</span>
            {archives.length > 0 && (
              <button onClick={clearAllArchives} className="admin-clear-all-btn">
                <Trash2 size={14} />
                Clear All
              </button>
            )}
          </div>
          <div className="admin-list">
            {archives.map((archive) => (
              <div key={archive.id} className="admin-item">
                {editingArchiveId === archive.id ? (
                  <div className="admin-item-edit">
                    <textarea
                      value={editArchiveValue}
                      onChange={(e) => setEditArchiveValue(e.target.value)}
                      className="admin-edit-textarea"
                      autoFocus
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') cancelArchiveEdit();
                      }}
                    />
                    <div className="admin-item-actions">
                      <button onClick={saveArchiveEdit} className="admin-action-btn save">
                        <Check size={14} />
                      </button>
                      <button onClick={cancelArchiveEdit} className="admin-action-btn cancel">
                        <X size={14} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="admin-item-content archive">
                      <div className="admin-archive-meta">
                        <span className="admin-archive-hash">{archive.hash}</span>
                        <span className="admin-archive-depth">Depth {archive.depth_level}</span>
                      </div>
                      <span className="admin-item-text">{archive.content}</span>
                    </div>
                    <div className="admin-item-actions">
                      <button
                        onClick={() => startArchiveEdit(archive)}
                        className="admin-action-btn edit"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => deleteArchive(archive.id)}
                        className="admin-action-btn delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
            {archives.length === 0 && (
              <div className="admin-empty">No archives found</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
