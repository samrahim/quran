import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import studentService from '@/services/students'
import type { Student } from '@/services/students'
import './StudentsList.css'

const PAGE_SIZE = 10

const statusMap: Record<string, string> = {
    active: 'نشط',
    inactive: 'غير نشط',
    archived: 'مؤرشف',
}

const genderMap: Record<string, string> = {
    male: 'ذكر',
    female: 'أنثى',
}

export default function StudentsList() {
    const navigate = useNavigate()
    const [students, setStudents] = useState<Student[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    // Filter state
    const [searchQuery, setSearchQuery] = useState('')
    const [groupId, setGroupId] = useState('')
    const [gender, setGender] = useState('')
    const [status, setStatus] = useState('')
    const [ageMin, setAgeMin] = useState('')
    const [ageMax, setAgeMax] = useState('')

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
    const offset = (page - 1) * PAGE_SIZE

    useEffect(() => {
        const loadStudents = async () => {
            setIsLoading(true)
            setError(null)

            try {
                const filters: any = {}
                if (searchQuery) filters.search = searchQuery
                if (gender) filters.gender = gender
                if (status) filters.status = status
                if (groupId) filters.group_id = groupId
                if (ageMin) filters.age_min = parseInt(ageMin)
                if (ageMax) filters.age_max = parseInt(ageMax)

                const response = await studentService.getStudents(filters, PAGE_SIZE, offset)
                setStudents(response.data || [])
                setTotal(response.meta?.total || 0)
            } catch (err: any) {
                setError(err?.message || 'تعذر تحميل قائمة الطلاب')
            } finally {
                setIsLoading(false)
            }
        }

        loadStudents()
    }, [offset, searchQuery, gender, status, groupId, ageMin, ageMax])

    // Reset to page 1 when filters change
    useEffect(() => {
        setPage(1)
    }, [searchQuery, gender, status, groupId, ageMin, ageMax])

    const pageNumbers = useMemo(() => {
        const pages: number[] = []
        const start = Math.max(1, page - 2)
        const end = Math.min(totalPages, page + 2)
        for (let i = start; i <= end; i += 1) {
            pages.push(i)
        }
        return pages
    }, [page, totalPages])

    const formatDate = (value?: string) => {
        if (!value) return '-'
        const date = new Date(value)
        if (Number.isNaN(date.getTime())) return '-'
        return date.toLocaleDateString('en-US')
    }

    const handleResetFilters = () => {
        setSearchQuery('')
        setGender('')
        setStatus('')
        setGroupId('')
        setAgeMin('')
        setAgeMax('')
        setPage(1)
    }

    return (
        <section className="students-page" dir="rtl">
            <div className="students-page-header">
                <div>
                    <h1>قائمة الطلاب</h1>
                    <p>عرض وإدارة جميع الطلاب المسجلين في النظام</p>
                </div>
                <div className="students-summary">إجمالي الطلاب: {total}</div>
            </div>

            {/* Filter Section */}
            <div className="students-filter-section">
                <div className="students-filter-search">
                    <span>🔍</span>
                    <input
                        type="text"
                        placeholder="بحث عن طالب..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="students-filter-group">
                    <select
                        className="students-filter-select"
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                    >
                        <option value="">كل الجنسين</option>
                        <option value="male">ذكر</option>
                        <option value="female">أنثى</option>
                    </select>

                    <select
                        className="students-filter-select"
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                    >
                        <option value="">كل الحالات</option>
                        <option value="active">نشط</option>
                        <option value="inactive">غير نشط</option>
                        <option value="archived">مؤرشف</option>
                    </select>

                    <div className="students-filter-age">
                        <input
                            type="number"
                            className="students-filter-age-input"
                            placeholder="العمر من"
                            min="0"
                            max="99"
                            value={ageMin}
                            onChange={(e) => setAgeMin(e.target.value)}
                        />
                        <span className="students-filter-age-separator">—</span>
                        <input
                            type="number"
                            className="students-filter-age-input"
                            placeholder="إلى"
                            min="0"
                            max="99"
                            value={ageMax}
                            onChange={(e) => setAgeMax(e.target.value)}
                        />
                    </div>

                    <button type="button" className="students-filter-reset" onClick={handleResetFilters}>
                        ✕ إعادة تعيين
                    </button>

                    <button
                        type="button"
                        className="students-filter-add-btn"
                        onClick={() => navigate('/students/create')}
                    >
                        ➕ إضافة طالب
                    </button>
                </div>
            </div>

            <div className="students-card">
                {isLoading && <div className="students-state">جاري تحميل البيانات...</div>}
                {error && <div className="students-state students-error">{error}</div>}

                {!isLoading && !error && (
                    <>
                        <div className="students-table-wrapper">
                            <table className="students-table">
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>الاسم</th>
                                        <th>البريد الإلكتروني</th>
                                        <th>رقم الهاتف</th>
                                        <th>الجنس</th>
                                        <th>الحالة</th>
                                        <th>تاريخ الإضافة</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {students.length === 0 && (
                                        <tr>
                                            <td colSpan={7} className="students-empty">
                                                لا توجد بيانات حالياً
                                            </td>
                                        </tr>
                                    )}

                                    {students.map((student, index) => (
                                        <tr key={student.id}>
                                            <td>{offset + index + 1}</td>
                                            <td>{student.full_name}</td>
                                            <td>{student.email || '-'}</td>
                                            <td>{student.phone || '-'}</td>
                                            <td>{genderMap[student.gender || ''] || '-'}</td>
                                            <td>
                                                <span className={`student-status ${student.status}`}>
                                                    {statusMap[student.status] || student.status}
                                                </span>
                                            </td>
                                            <td>{formatDate(student.created_at)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="students-pagination">
                            <button
                                type="button"
                                onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                                disabled={page <= 1}
                            >
                                السابق
                            </button>

                            {pageNumbers.map((pageNo) => (
                                <button
                                    key={pageNo}
                                    type="button"
                                    className={pageNo === page ? 'active' : ''}
                                    onClick={() => setPage(pageNo)}
                                >
                                    {pageNo}
                                </button>
                            ))}

                            <button
                                type="button"
                                onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
                                disabled={page >= totalPages}
                            >
                                التالي
                            </button>
                        </div>
                    </>
                )}
            </div>
        </section>
    )
}