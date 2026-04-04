import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import './Sidebar.css'

interface NavItem {
    label: string
    icon: string
    path: string
    submenu?: NavItem[]
}

const navigationItems: NavItem[] = [
    { label: 'Dashboard', icon: '🏠', path: '/' },
    {
        label: 'Student Management',
        icon: '👨‍🎓',
        path: '/students',
        submenu: [
            { label: 'Students List', icon: '📋', path: '/students' },
            { label: 'Attendance', icon: '✓', path: '/attendance' },
            { label: 'Memorization', icon: '📖', path: '/memorization' },
            { label: 'Recitation', icon: '🎤', path: '/recitation' },
            { label: 'Exams', icon: '📝', path: '/exams' },
        ],
    },
    {
        label: 'Staff Management',
        icon: '👨‍🏫',
        path: '/staff',
        submenu: [
            { label: 'Teachers', icon: '👨‍🏫', path: '/teachers' },
            { label: 'Groups/Circles', icon: '👥', path: '/groups' },
            { label: 'Schedule', icon: '📅', path: '/schedule' },
        ],
    },
    {
        label: 'Financial',
        icon: '💳',
        path: '/financial',
        submenu: [
            { label: 'Student Fees', icon: '💰', path: '/fees' },
            { label: 'Payroll', icon: '💵', path: '/payroll' },
            { label: 'Expenses', icon: '📊', path: '/expenses' },
        ],
    },
    {
        label: 'Academic',
        icon: '🎓',
        path: '/academic',
        submenu: [
            { label: 'Academic Years', icon: '📅', path: '/academic-years' },
            { label: 'Holidays', icon: '🏖️', path: '/holidays' },
        ],
    },
    {
        label: 'Admin',
        icon: '⚙️',
        path: '/admin',
        submenu: [
            { label: 'Reports', icon: '📈', path: '/reports' },
            { label: 'Notifications', icon: '🔔', path: '/notifications' },
            { label: 'Settings', icon: '⚙️', path: '/settings' },
        ],
    },
]

export default function Sidebar() {
    const { user } = useAuth()
    const [expandedMenu, setExpandedMenu] = useState<string | null>(null)
    const location = useLocation()

    const toggleSubmenu = (label: string) => {
        setExpandedMenu(expandedMenu === label ? null : label)
    }

    const isActive = (path: string): boolean => {
        return location.pathname === path
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <span className="logo-icon">🌙</span>
                    <span className="logo-text">نور القرآن</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {navigationItems.map((item) => (
                    <div key={item.label} className="nav-item-container">
                        {item.submenu ? (
                            <>
                                <button
                                    className={`nav-item nav-parent ${expandedMenu === item.label ? 'expanded' : ''}`}
                                    onClick={() => toggleSubmenu(item.label)}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    <span className="nav-label">{item.label}</span>
                                    <span className="nav-arrow">›</span>
                                </button>
                                {expandedMenu === item.label && (
                                    <div className="nav-submenu">
                                        {item.submenu.map((subitem) => (
                                            <Link
                                                key={subitem.label}
                                                to={subitem.path}
                                                className={`nav-item nav-subitem ${isActive(subitem.path) ? 'active' : ''}`}
                                            >
                                                <span className="nav-icon">{subitem.icon}</span>
                                                <span className="nav-label">{subitem.label}</span>
                                            </Link>
                                        ))}
                                    </div>
                                )}
                            </>
                        ) : (
                            <Link
                                to={item.path}
                                className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                            >
                                <span className="nav-icon">{item.icon}</span>
                                <span className="nav-label">{item.label}</span>
                            </Link>
                        )}
                    </div>
                ))}
            </nav>

            <div className="sidebar-footer">
                <div className="user-info">
                    <div className="user-avatar">{user?.name?.charAt(0) || 'A'}</div>
                    <div className="user-details">
                        <p className="user-name">{user?.name || 'Admin'}</p>
                        <p className="user-role">{user?.role === 'super_admin' ? 'Super Admin' : 'User'}</p>
                    </div>
                </div>
            </div>
        </aside>
    )
}
