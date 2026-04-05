import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { useNotifications } from '@/contexts/NotificationsContext'
import './Topbar.css'

const notificationTypeEmoji: Record<string, string> = {
    student_created: '🎓',
    student_updated: '✏️',
    attendance: '✓',
    group_created: '👥',
    info: '📋',
    error: '❌',
}

export default function Topbar() {
    const navigate = useNavigate()
    const { user, logout } = useAuth()
    const { isDark, toggleTheme } = useTheme()
    const { notifications, unreadCount, markAsRead, clearNotifications } = useNotifications()
    const [searchValue, setSearchValue] = useState('')
    const [showNotifications, setShowNotifications] = useState(false)
    const [showUserMenu, setShowUserMenu] = useState(false)

    const handleLogout = () => {
        logout()
        navigate('/login')
    }

    return (
        <header className="topbar">
            <div className="topbar-left">
                <div className="search-container">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="ابحث عن الطلاب، المعلمين، الفصول..."
                        value={searchValue}
                        onChange={(e) => setSearchValue(e.target.value)}
                    />
                    <span className="search-icon">🔍</span>
                </div>
            </div>

            <div className="topbar-right">
                {/* Notifications */}
                <div className="topbar-item notification-container">
                    <button
                        type="button"
                        className="notification-btn"
                        onClick={() => {
                            setShowNotifications(!showNotifications)
                            setShowUserMenu(false)
                        }}
                    >
                        <span className="notification-icon">🔔</span>
                        {unreadCount > 0 && (
                            <span className="notification-badge">{unreadCount}</span>
                        )}
                    </button>

                    {showNotifications && (
                        <div className="notification-dropdown">
                            <div className="dropdown-header">
                                <h3>الإشعارات</h3>
                                {unreadCount > 0 && (
                                    <button
                                        type="button"
                                        className="mark-all-read-btn"
                                        onClick={() => {
                                            notifications.forEach((n) => {
                                                if (!n.read) markAsRead(n.id!)
                                            })
                                        }}
                                    >
                                        وضع علامة على الكل كمقروء
                                    </button>
                                )}
                            </div>
                            <div className="notification-list">
                                {notifications.length > 0 ? (
                                    notifications.map((notification) => (
                                        <div
                                            key={notification.id}
                                            className={`notification-item ${notification.type} ${!notification.read ? 'unread' : ''}`}
                                            onClick={() => markAsRead(notification.id!)}
                                        >
                                            <div className="notification-avatar">
                                                {notificationTypeEmoji[notification.type] || '📌'}
                                            </div>
                                            <div className="notification-content">
                                                <p className="notification-title">{notification.title}</p>
                                                <p className="notification-message">
                                                    {notification.message}
                                                </p>
                                                <span className="notification-time">
                                                    {new Date(notification.timestamp).toLocaleTimeString('ar-SA')}
                                                </span>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="empty-state">
                                        <p>لا توجد إشعارات</p>
                                    </div>
                                )}
                            </div>
                            {notifications.length > 0 && (
                                <div className="dropdown-footer">
                                    <button
                                        type="button"
                                        className="clear-btn"
                                        onClick={() => clearNotifications()}
                                    >
                                        مسح جميع الإشعارات
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Messages */}
                <div className="topbar-item">
                    <button type="button" className="topbar-btn">
                        <span className="message-icon">💬</span>
                    </button>
                </div>

                {/* Theme Toggle */}
                <div className="topbar-item">
                    <button type="button" className="topbar-btn" onClick={toggleTheme} title="تبديل المظهر">
                        <span className="theme-icon">{isDark ? '☀️' : '🌙'}</span>
                    </button>
                </div>

                {/* User Menu */}
                <div className="topbar-item user-menu-container">
                    <button
                        type="button"
                        className="user-menu-btn"
                        onClick={() => {
                            setShowUserMenu(!showUserMenu)
                            setShowNotifications(false)
                        }}
                    >
                        <div className="user-avatar-small">{user?.name?.charAt(0) || 'A'}</div>
                        <span className="user-name-small">{user?.name || 'أحمد محمد'}</span>
                        <span className="dropdown-arrow">▼</span>
                    </button>

                    {showUserMenu && (
                        <div className="user-dropdown">
                            <div className="user-info-header">
                                <div className="user-avatar-large">{user?.name?.charAt(0) || 'A'}</div>
                                <div className="user-info-details">
                                    <p className="user-name-large">{user?.name || 'أحمد محمد'}</p>
                                    <p className="user-email">{user?.email || 'ahmed@school.com'}</p>
                                </div>
                            </div>

                            <div className="user-menu-items">
                                <button type="button" className="user-menu-item">
                                    <span className="menu-icon">👤</span>
                                    <span>الملف الشخصي</span>
                                </button>
                                <button type="button" className="user-menu-item">
                                    <span className="menu-icon">⚙️</span>
                                    <span>الإعدادات</span>
                                </button>
                                <button type="button" className="user-menu-item" onClick={toggleTheme}>
                                    <span className="menu-icon">{isDark ? '☀️' : '🌙'}</span>
                                    <span>{isDark ? 'الوضع النهاري' : 'الوضع الليلي'}</span>
                                </button>
                                <hr className="menu-divider" />
                                <button type="button" className="user-menu-item logout" onClick={handleLogout}>
                                    <span className="menu-icon">🚪</span>
                                    <span>تسجيل الخروج</span>
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Settings Icon */}
                <div className="topbar-item">
                    <button type="button" className="topbar-btn">
                        <span className="settings-icon">⚙️</span>
                    </button>
                </div>
            </div>
        </header>
    )
}
