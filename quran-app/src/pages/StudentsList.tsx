import { useEffect, useMemo, useState } from 'react'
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
    const [students, setStudents] = useState<Student[]>([])
    const [total, setTotal] = useState(0)
    const [page, setPage] = useState(1)
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE))
    const offset = (page - 1) * PAGE_SIZE

    useEffect(() => {
        const loadStudents = async () => {
            setIsLoading(true)
            setError(null)

            try {
                const response = await studentService.getStudents(undefined, PAGE_SIZE, offset)
                setStudents(response.data || [])
                setTotal(response.meta?.total || 0)
            } catch (err: any) {
                setError(err?.message || 'تعذر تحميل قائمة الطلاب')
            } finally {
                setIsLoading(false)
            }
        }

        loadStudents()
    }, [offset])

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
        return date.toLocaleDateString('ar-SA')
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