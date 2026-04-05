import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import studentService from '@/services/students'
import type { CreateStudentRequest } from '@/services/students'
import './CreateStudent.css'

interface FormErrors {
    full_name?: string
    email?: string
    phone?: string
    gender?: string
    date_of_birth?: string
    status?: string
}

export default function CreateStudent() {
    const navigate = useNavigate()
    const { user } = useAuth()
    const [isLoading, setIsLoading] = useState(false)
    const [successMessage, setSuccessMessage] = useState('')
    const [serverError, setServerError] = useState('')

    // Form state
    const [fullName, setFullName] = useState('')
    const [email, setEmail] = useState('')
    const [phone, setPhone] = useState('')
    const [gender, setGender] = useState('')
    const [dateOfBirth, setDateOfBirth] = useState('')
    const [status, setStatus] = useState('active')

    // Validation errors
    const [errors, setErrors] = useState<FormErrors>({})

    const validateForm = (): boolean => {
        const newErrors: FormErrors = {}

        // Full name validation
        if (!fullName.trim()) {
            newErrors.full_name = 'الاسم الكامل مطلوب'
        } else if (fullName.trim().length < 3) {
            newErrors.full_name = 'الاسم يجب أن يكون 3 أحرف على الأقل'
        } else if (fullName.trim().length > 100) {
            newErrors.full_name = 'الاسم يجب أن لا يتجاوز 100 حرف'
        }

        // Email validation (optional but must be valid if provided)
        if (email.trim()) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
            if (!emailRegex.test(email)) {
                newErrors.email = 'البريد الإلكتروني غير صحيح'
            }
        }

        // Phone validation (optional but must be valid if provided)
        if (phone.trim()) {
            const phoneRegex = /^[\d\s\-+()]+$/
            if (!phoneRegex.test(phone) || phone.replace(/\D/g, '').length < 7) {
                newErrors.phone = 'رقم الهاتف غير صحيح'
            }
        }

        // Gender validation (optional)
        if (gender && !['male', 'female'].includes(gender)) {
            newErrors.gender = 'الجنس غير صحيح'
        }

        // Date of birth validation (optional)
        if (dateOfBirth) {
            const birthDate = new Date(dateOfBirth)
            const today = new Date()
            if (birthDate > today) {
                newErrors.date_of_birth = 'تاريخ الميلاد يجب أن يكون في الماضي'
            }
            // Check if age is reasonable (between 3 and 80)
            const age = today.getFullYear() - birthDate.getFullYear()
            if (age < 3 || age > 80) {
                newErrors.date_of_birth = 'العمر يجب أن يكون بين 3 و 80 سنة'
            }
        }

        setErrors(newErrors)
        return Object.keys(newErrors).length === 0
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setServerError('')
        setSuccessMessage('')

        // Check if user has school context (required for creation)
        if (!user?.school_id) {
            setServerError('لا يمكن إنشاء طالب بدون اختيار مدرسة. يرجى التواصل مع المدير.')
            return
        }

        if (!validateForm()) {
            return
        }

        setIsLoading(true)

        try {
            const createRequest: CreateStudentRequest = {
                full_name: fullName.trim(),
                status: status,
            }

            if (email.trim()) {
                createRequest.email = email.trim()
            }
            if (phone.trim()) {
                createRequest.phone = phone.trim()
            }
            if (gender) {
                createRequest.gender = gender
            }
            if (dateOfBirth) {
                createRequest.date_of_birth = dateOfBirth
            }

            // Pass school_id as query parameter (needed for super_admin)
            await studentService.createStudent(createRequest, user.school_id)

            setSuccessMessage('تم إنشاء الطالب بنجاح!')

            // Reset form
            setFullName('')
            setEmail('')
            setPhone('')
            setGender('')
            setDateOfBirth('')
            setStatus('active')
            setErrors({})

            // Navigate back to students list after 1.5 seconds
            setTimeout(() => {
                navigate('/students')
            }, 1500)
        } catch (err: any) {
            const errorMsg = err?.message || 'حدث خطأ أثناء إنشاء الطالب. يرجى المحاولة مجدداً'
            setServerError(errorMsg)
        } finally {
            setIsLoading(false)
        }
    }

    const handleCancel = () => {
        navigate('/students')
    }

    return (
        <section className="create-student-page" dir="rtl">
            <div className="create-student-header">
                <div>
                    <h1>إضافة طالب جديد</h1>
                    <p>ملء النموذج أدناه لإضافة طالب جديد إلى النظام</p>
                </div>
            </div>

            <div className="create-student-card">
                {successMessage && (
                    <div className="create-student-alert create-student-alert-success">
                        ✓ {successMessage}
                    </div>
                )}
                {serverError && (
                    <div className="create-student-alert create-student-alert-error">
                        ✕ {serverError}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="create-student-form">
                    {/* Full Name */}
                    <div className="form-group">
                        <label htmlFor="fullName" className="form-label">
                            الاسم الكامل <span className="form-required">*</span>
                        </label>
                        <input
                            id="fullName"
                            type="text"
                            className={`form-input ${errors.full_name ? 'form-input-error' : ''}`}
                            placeholder="محمد أحمد السعدي"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            disabled={isLoading}
                        />
                        {errors.full_name && (
                            <span className="form-error">{errors.full_name}</span>
                        )}
                    </div>

                    {/* Email and Phone Row */}
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">
                                البريد الإلكتروني
                            </label>
                            <input
                                id="email"
                                type="email"
                                className={`form-input ${errors.email ? 'form-input-error' : ''}`}
                                placeholder="student@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                disabled={isLoading}
                            />
                            {errors.email && (
                                <span className="form-error">{errors.email}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="phone" className="form-label">
                                رقم الهاتف
                            </label>
                            <input
                                id="phone"
                                type="tel"
                                className={`form-input ${errors.phone ? 'form-input-error' : ''}`}
                                placeholder="966501234567"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value)}
                                disabled={isLoading}
                            />
                            {errors.phone && (
                                <span className="form-error">{errors.phone}</span>
                            )}
                        </div>
                    </div>

                    {/* Gender and Date of Birth Row */}
                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="gender" className="form-label">
                                الجنس
                            </label>
                            <select
                                id="gender"
                                className={`form-input ${errors.gender ? 'form-input-error' : ''}`}
                                value={gender}
                                onChange={(e) => setGender(e.target.value)}
                                disabled={isLoading}
                            >
                                <option value="">اختر الجنس</option>
                                <option value="male">ذكر</option>
                                <option value="female">أنثى</option>
                            </select>
                            {errors.gender && (
                                <span className="form-error">{errors.gender}</span>
                            )}
                        </div>

                        <div className="form-group">
                            <label htmlFor="dateOfBirth" className="form-label">
                                تاريخ الميلاد
                            </label>
                            <input
                                id="dateOfBirth"
                                type="date"
                                className={`form-input ${errors.date_of_birth ? 'form-input-error' : ''}`}
                                value={dateOfBirth}
                                onChange={(e) => setDateOfBirth(e.target.value)}
                                disabled={isLoading}
                            />
                            {errors.date_of_birth && (
                                <span className="form-error">{errors.date_of_birth}</span>
                            )}
                        </div>
                    </div>

                    {/* Status */}
                    <div className="form-group">
                        <label htmlFor="status" className="form-label">
                            الحالة <span className="form-required">*</span>
                        </label>
                        <select
                            id="status"
                            className={`form-input ${errors.status ? 'form-input-error' : ''}`}
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            disabled={isLoading}
                        >
                            <option value="active">نشط</option>
                            <option value="inactive">موقوف</option>
                            <option value="archived">مؤرشف</option>
                        </select>
                        {errors.status && (
                            <span className="form-error">{errors.status}</span>
                        )}
                    </div>

                    {/* Form Actions */}
                    <div className="form-actions">
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? 'جاري الإنشاء...' : '✓ إنشاء الطالب'}
                        </button>
                        <button
                            type="button"
                            className="btn btn-secondary"
                            onClick={handleCancel}
                            disabled={isLoading}
                        >
                            ✕ إلغاء
                        </button>
                    </div>
                </form>
            </div>
        </section>
    )
}
