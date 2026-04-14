// src/contexts/UnreadContext.jsx
import { createContext, useContext } from 'react';
import { useUnreadMessages } from '../hooks/useUnreadMessages';

const UnreadContext = createContext({ unreadCount: 0, refreshUnread: () => {} });

export function UnreadProvider({ children }) {
  const { unreadCount, refreshUnread } = useUnreadMessages(30000);
  return (
    <UnreadContext.Provider value={{ unreadCount, refreshUnread }}>
      {children}
    </UnreadContext.Provider>
  );
}

export const useUnread = () => useContext(UnreadContext);