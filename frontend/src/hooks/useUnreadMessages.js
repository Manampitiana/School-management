// src/hooks/useUnreadMessages.js
import { useState, useEffect, useCallback } from 'react';
import axiosClient from '../services/axios';

export function useUnreadMessages(intervalMs = 30000) {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchCount = useCallback(() => {
    axiosClient.get('/contacts/unread-count')
      .then(({ data }) => setUnreadCount(data.count))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetchCount();
    const timer = setInterval(fetchCount, intervalMs);
    return () => clearInterval(timer);
  }, [fetchCount, intervalMs]);

  return { unreadCount, refreshUnread: fetchCount };
}