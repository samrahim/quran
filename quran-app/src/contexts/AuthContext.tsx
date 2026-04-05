import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import authService from '@/services/authService'
import { wsService } from '@/services/websocket'

interface User {
    id: string
    email: string
    name: string
    role: 'super_admin' | 'admin' | 'teacher' | 'guardian' | string
    avatar?: string
    school_id?: string
}

interface AuthContextType {
    user: User | null
    token: string | null
    refreshToken: string | null
    isAuthenticated: boolean
    isLoading: boolean
    error: string | null
    login: (email: string, password: string) => Promise<void>
    logout: () => void
    setUser: (user: User | null) => void
    setToken: (token: string | null) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [token, setToken] = useState<string | null>(null)
    const [refreshToken, setRefreshToken] = useState<string | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Initialize from localStorage on mount
    useEffect(() => {
        const storedToken = localStorage.getItem('authToken')
        const storedRefreshToken = localStorage.getItem('refreshToken')
        const storedUser = localStorage.getItem('authUser')

        if (storedToken && storedUser) {
            try {
                setToken(storedToken)
                setRefreshToken(storedRefreshToken)
                setUser(JSON.parse(storedUser))
            } catch (error) {
                console.error('Failed to restore auth state:', error)
                localStorage.removeItem('authToken')
                localStorage.removeItem('refreshToken')
                localStorage.removeItem('authUser')
            }
        }

        setIsLoading(false)
    }, [])

    const login = async (email: string, password: string) => {
        setIsLoading(true)
        setError(null)

        try {
            // Call login API
            const tokenPair = await authService.login(email, password)

            // Store tokens
            localStorage.setItem('authToken', tokenPair.access_token)
            localStorage.setItem('refreshToken', tokenPair.refresh_token)
            setToken(tokenPair.access_token)
            setRefreshToken(tokenPair.refresh_token)

            // Set tokens in API service so subsequent requests include Authorization header
            // The api service will use the token from localStorage for requests

            // Fetch user data from /me endpoint
            const userData = await authService.me()

            // Transform user data to match our User interface
            const user: User = {
                id: userData.id,
                email: userData.email,
                name: userData.name || userData.email || 'User',
                role: userData.role,
                avatar: userData.avatar || (userData.name || userData.email || 'U').charAt(0).toUpperCase(),
                school_id: userData.school_id,
            }

            // Store user data
            localStorage.setItem('authUser', JSON.stringify(user))
            setUser(user)

            // Connect to WebSocket after successful login
            try {
                await wsService.connect()
            } catch (wsErr) {
                console.warn('Failed to connect WebSocket:', wsErr)
                // Don't fail login if WebSocket fails, but log it
            }
        } catch (err: any) {
            const errorMessage = err.message || 'Login failed. Please check your credentials.'
            setError(errorMessage)
            console.error('Login failed:', err)
            throw new Error(errorMessage)
        } finally {
            setIsLoading(false)
        }
    }

    const logout = () => {
        // Disconnect WebSocket
        wsService.disconnect()

        // Call logout API
        authService.logout().catch((err) => {
            console.warn('Logout API call failed:', err)
        })

        // Clear local storage and state
        localStorage.removeItem('authToken')
        localStorage.removeItem('refreshToken')
        localStorage.removeItem('authUser')
        setToken(null)
        setRefreshToken(null)
        setUser(null)
        setError(null)
    }

    const value: AuthContextType = {
        user,
        token,
        refreshToken,
        isAuthenticated: !!token && !!user,
        isLoading,
        error,
        login,
        logout,
        setUser,
        setToken,
    }

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextType {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}
