import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { getUserPreferences, saveUserPreferences, type ThemePreference } from '@/services/userPreferences'

type Theme = ThemePreference

interface ThemeContextType {
    theme: Theme
    isDark: boolean
    toggleTheme: () => void
    setTheme: (theme: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

function getInitialTheme(): Theme {
    try {
        const prefs = getUserPreferences()
        if (prefs.theme === 'dark' || prefs.theme === 'light') {
            return prefs.theme
        }
    } catch {
        // ignore and continue fallback
    }

    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
        return 'dark'
    }

    return 'light'
}

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [theme, setThemeState] = useState<Theme>(() => getInitialTheme())

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)
        document.body.classList.toggle('theme-dark', theme === 'dark')
        document.body.classList.toggle('theme-light', theme === 'light')
        saveUserPreferences({ theme })
    }, [theme])

    useEffect(() => {
        const onStorage = () => {
            const next = getUserPreferences().theme
            setThemeState(next)
        }
        window.addEventListener('storage', onStorage)
        return () => window.removeEventListener('storage', onStorage)
    }, [])

    const setTheme = (nextTheme: Theme) => {
        setThemeState(nextTheme)
    }

    const toggleTheme = () => {
        setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'))
    }

    const value = useMemo(
        () => ({
            theme,
            isDark: theme === 'dark',
            toggleTheme,
            setTheme,
        }),
        [theme]
    )

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextType {
    const context = useContext(ThemeContext)
    if (!context) {
        throw new Error('useTheme must be used within ThemeProvider')
    }
    return context
}
