import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Topbar from './Topbar'
import NotificationsCenter from '../NotificationsCenter'
import './Layout.css'

/**
 * Main Layout Component
 * Wraps all pages with Sidebar, Topbar, NotificationsCenter, and main content area
 */
export default function Layout() {
    return (
        <div className="layout-container">
            <Sidebar />
            <div className="layout-main">
                <Topbar />
                <main className="layout-content">
                    <Outlet />
                </main>
            </div>
            <NotificationsCenter />
        </div>
    )
}
