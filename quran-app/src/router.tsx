import { createBrowserRouter } from 'react-router-dom'
import Layout from '@/components/Layout/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import Dashboard from '@/pages/Dashboard'
import Login from '@/pages/Login'

// Define route configuration
export const routes = [
    {
        path: '/login',
        element: <Login />,
    },
    {
        path: '/',
        element: (
            <ProtectedRoute>
                <Layout />
            </ProtectedRoute>
        ),
        children: [
            {
                index: true,
                element: <Dashboard />,
            },
            // Add more routes here as pages are created
            // {
            //   path: 'students',
            //   element: <StudentsPage />,
            // },
            // {
            //   path: 'attendance',
            //   element: <AttendancePage />,
            // },
            // ... more routes
        ],
    },
]

// Create router instance
export const router = createBrowserRouter(routes)

export default router
