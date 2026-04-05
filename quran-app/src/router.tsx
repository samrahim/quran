import { createBrowserRouter } from 'react-router-dom'
import Layout from '@/components/Layout/Layout'
import { ProtectedRoute } from '@/components/ProtectedRoute'
import Dashboard from '@/pages/Dashboard'
import Login from '@/pages/Login'
import StudentsList from '@/pages/StudentsList'
import CreateStudent from '@/pages/CreateStudent'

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
            {
                path: 'students',
                element: <StudentsList />,
            },
            {
                path: 'students/create',
                element: <CreateStudent />,
            },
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
