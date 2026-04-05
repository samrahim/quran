import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import { wsService, type Notification } from '@/services/websocket'

interface NotificationsContextType {
    notifications: Notification[]
    unreadCount: number
    addNotification: (notification: Omit<Notification, 'id' | 'timestamp'>) => void
    removeNotification: (id: string) => void
    clearNotifications: () => void
    markAsRead: (id: string) => void
}

const NotificationsContext = createContext<NotificationsContextType | undefined>(undefined)

export function NotificationsProvider({ children }: { children: ReactNode }) {
    const [notifications, setNotifications] = useState<Notification[]>([])

    const removeNotification = useCallback((id: string) => {
        setNotifications((prev) => prev.filter((n) => n.id !== id))
    }, [])

    const addNotification = useCallback((notification: Omit<Notification, 'id' | 'timestamp'>) => {
        const id = `notif-${Date.now()}-${Math.random()}`
        const newNotification: Notification = {
            ...notification,
            id,
            timestamp: new Date().toISOString(),
            read: false,
        }

        setNotifications((prev) => [newNotification, ...prev])

        // Auto-remove after 10 seconds for info notifications
        if (notification.type === 'info') {
            setTimeout(() => {
                removeNotification(id)
            }, 10000)
        }
    }, [removeNotification])

    // Handle WebSocket events
    useEffect(() => {
        // Subscribe to various events
        const unsubscribeStudentCreated = wsService.on('student_created', (data) => {
            addNotification({
                type: 'student_created',
                title: 'طالب جديد',
                message: `تم إضافة الطالب: ${data.full_name || 'طالب جديد'}`,
                data,
            })
        })

        const unsubscribeStudentUpdated = wsService.on('student_updated', (data) => {
            addNotification({
                type: 'student_updated',
                title: 'تحديث الطالب',
                message: `تم تحديث بيانات الطالب: ${data.full_name || 'طالب'}`,
                data,
            })
        })

        const unsubscribeAttendance = wsService.on('attendance_recorded', (data) => {
            addNotification({
                type: 'attendance',
                title: 'تسجيل الحضور',
                message: `تم تسجيل حضور: ${data.student_name || 'طالب'}`,
                data,
            })
        })

        const unsubscribeGroupCreated = wsService.on('group_created', (data) => {
            addNotification({
                type: 'group_created',
                title: 'حلقة جديدة',
                message: `تم إنشاء حلقة: ${data.name || 'حلقة جديدة'}`,
                data,
            })
        })

        const unsubscribeError = wsService.on('error', (data) => {
            addNotification({
                type: 'error',
                title: 'خطأ',
                message: data?.message || 'حدث خطأ في الخادم',
                data,
            })
        })

        // Cleanup on unmount
        return () => {
            unsubscribeStudentCreated()
            unsubscribeStudentUpdated()
            unsubscribeAttendance()
            unsubscribeGroupCreated()
            unsubscribeError()
        }
    }, [addNotification])

    const clearNotifications = useCallback(() => {
        setNotifications([])
    }, [])

    const markAsRead = useCallback((id: string) => {
        setNotifications((prev) =>
            prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        )
    }, [])

    const unreadCount = notifications.filter((n) => !n.read).length

    const value: NotificationsContextType = {
        notifications,
        unreadCount,
        addNotification,
        removeNotification,
        clearNotifications,
        markAsRead,
    }

    return (
        <NotificationsContext.Provider value={value}>
            {children}
        </NotificationsContext.Provider>
    )
}

export function useNotifications(): NotificationsContextType {
    const context = useContext(NotificationsContext)
    if (context === undefined) {
        throw new Error('useNotifications must be used within NotificationsProvider')
    }
    return context
}
