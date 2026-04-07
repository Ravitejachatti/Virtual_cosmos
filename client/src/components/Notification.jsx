import { useEffect } from 'react';
import useGameStore from '../store/useGameStore';

export default function Notification() {
  const notifications = useGameStore((s) => s.notifications);
  const removeNotification = useGameStore((s) => s.removeNotification);

  useEffect(() => {
    // Auto-dismiss notifications after 3.5 seconds
    const timers = notifications.map((n) =>
      setTimeout(() => removeNotification(n.id), 3500)
    );
    return () => timers.forEach(clearTimeout);
  }, [notifications, removeNotification]);

  if (notifications.length === 0) return null;

  return (
    <div className="notification-container" id="notifications">
      {notifications.map((n) => (
        <div
          key={n.id}
          className={`notification ${n.type || 'info'}`}
        >
          {n.icon && <span style={{ marginRight: '8px' }}>{n.icon}</span>}
          {n.message}
        </div>
      ))}
    </div>
  );
}
