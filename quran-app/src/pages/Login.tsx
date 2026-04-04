import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import './Login.css'

export default function Login() {
    const navigate = useNavigate()
    const { login, isLoading } = useAuth()
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setError('')

        if (!email || !password) {
            setError('يرجى إدخال البريد الإلكتروني وكلمة المرور')
            return
        }

        if (!email.includes('@')) {
            setError('يرجى إدخال بريد إلكتروني صحيح')
            return
        }

        try {
            await login(email, password)
            navigate('/')
        } catch (err: any) {
            // Show specific error message from API or generic fallback
            const errorMsg = err?.message || 'فشل تسجيل الدخول. يرجى التحقق من بيانات الاعتماد والمحاولة مجدداً'
            setError(errorMsg)
        }
    }

    const handleDemoLogin = async () => {
        setError('')
        try {
            // Use a demo account - you'll need to create this in the database
            await login('admin@quranschool.com', 'Admin1234!')
            navigate('/')
        } catch (err: any) {
            const errorMsg = err?.message || 'فشل تسجيل الدخول التجريبي. يرجى المحاولة لاحقاً'
            setError(errorMsg)
        }
    }

    return (
        <div className="login-container">
            <div className="login-bg-pattern" />

            <div className="login-wrapper">
                {/* Left Side - Branding */}
                <div className="login-branding">
                    <div className="login-logo-section">
                        <div className="login-logo-circle">
                            <span className="login-logo-icon">🌙</span>
                        </div>
                        <h1>نور القرآن</h1>
                        <p className="login-subtitle">نظام إدارة مدرسة القرآن المتكاملة</p>
                    </div>

                    <div className="login-features">
                        <div className="feature-item">
                            <span className="feature-icon">📚</span>
                            <span className="feature-text">إدارة الطلاب والحفظ</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">📊</span>
                            <span className="feature-text">التقارير والإحصائيات</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">👥</span>
                            <span className="feature-text">إدارة المعلمين</span>
                        </div>
                        <div className="feature-item">
                            <span className="feature-icon">💰</span>
                            <span className="feature-text">إدارة الرسوم</span>
                        </div>
                    </div>
                </div>

                {/* Right Side - Login Form */}
                <div className="login-form-section">
                    <div className="login-form-wrapper">
                        <h2 className="login-form-title">تسجيل الدخول</h2>
                        <p className="login-form-subtitle">أدخل بيانات اعتمادك للدخول للنظام</p>

                        {error && <div className="login-error-message">{error}</div>}

                        <form onSubmit={handleSubmit} className="login-form">
                            <div className="form-group">
                                <label htmlFor="email" className="form-label">
                                    البريد الإلكتروني
                                </label>
                                <input
                                    id="email"
                                    type="email"
                                    className="form-input"
                                    placeholder="admin@school.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="password" className="form-label">
                                    كلمة المرور
                                </label>
                                <div className="password-input-wrapper">
                                    <input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        className="form-input"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        disabled={isLoading}
                                    />
                                    <button
                                        type="button"
                                        className="password-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? '👁️' : '👁️‍🗨️'}
                                    </button>
                                </div>
                            </div>

                            <div className="form-options">
                                <label className="remember-me">
                                    <input
                                        type="checkbox"
                                        defaultChecked
                                        disabled={isLoading}
                                    />
                                    <span>تذكرني</span>
                                </label>
                                <a href="#" className="forgot-password">
                                    هل نسيت كلمة المرور؟
                                </a>
                            </div>

                            <button
                                type="submit"
                                className="login-button"
                                disabled={isLoading}
                            >
                                {isLoading ? 'جاري التسجيل...' : 'تسجيل الدخول'}
                            </button>
                        </form>

                        <div className="login-divider">
                            <span>أو</span>
                        </div>

                        <button
                            type="button"
                            className="demo-button"
                            onClick={handleDemoLogin}
                            disabled={isLoading}
                        >
                            🎯 دخول تجريبي
                        </button>

                        <div className="login-footer">
                            <p>
                                تم تطويره بواسطة
                                <span className="highlight"> نظام نور القرآن</span>
                            </p>
                            <p className="version">الإصدار 1.0.0</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
