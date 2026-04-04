import { createBrowserRouter } from 'react-router-dom'
import Layout from '@/components/Layout/Layout'
import Dashboard from '@/pages/Dashboard'

// Define route configuration
export const routes = [
    {
        path: '/',
        element: <Layout />,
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
