import { useNotifications } from '@/contexts/NotificationsContext'
import './NotificationsCenter.css'

export default function NotificationsCenter() {
    const { notifications, removeNotification, markAsRead } = useNotifications()

    return (
        <div className="notifications-center">
            {notifications.map((notification) => (
                <div
                    key={notification.id}
                    className={`notification-item notification-${notification.type}`}
                    onClick={() => markAsRead(notification.id!)}
                >
                    <div className="notification-content">
                        <div className="notification-header">
                            <span className="notification-title">{notification.title}</span>
                            <button
                                type="button"
                                className="notification-close"
                                onClick={(e) => {
                                    e.stopPropagation()
                                    removeNotification(notification.id!)
                                }}
                            >
                                ✕
                            </button>
                        </div>
                        <p className="notification-message">{notification.message}</p>
                        <span className="notification-time">
                            {new Date(notification.timestamp).toLocaleTimeString('ar-SA')}
                        </span>
                    </div>
                </div>
            ))}
        </div>
    )
}
