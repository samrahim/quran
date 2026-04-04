import './Dashboard.css'

interface StatCard {
    label: string
    value: number
    icon: string
    color: 'green' | 'gold' | 'blue' | 'red'
    change?: string
    changeType?: 'up' | 'down'
}

interface TopStudent {
    rank: number
    name: string
    memorized: string
    attendance: string
    rating: number
}

interface Notification {
    id: string
    message: string
    type: 'info' | 'success' | 'warning'
}

// Mock data
const statCardsData: StatCard[] = [
    {
        label: 'إجمالي الطلاب',
        value: 245,
        icon: '👨‍🎓',
        color: 'green',
        change: '+12 هذا الشهر',
        changeType: 'up',
    },
    {
        label: 'الحضور اليوم',
        value: 187,
        icon: '✅',
        color: 'blue',
        change: '+8 مقارنة بأمس',
        changeType: 'up',
    },
    {
        label: 'الطلاب النشطين',
        value: 189,
        icon: '⚡',
        color: 'gold',
        change: '92% معدل النشاط',
        changeType: 'up',
    },
    {
        label: 'المعلمين',
        value: 34,
        icon: '👨‍🏫',
        color: 'red',
        change: '+2 جديد',
        changeType: 'up',
    },
]

const topStudents: TopStudent[] = [
    { rank: 1, name: 'أحمد محمد علي', memorized: '12 جزء', attendance: '95%', rating: 5 },
    { rank: 2, name: 'فاطمة الزهراء', memorized: '10 أجزاء', attendance: '92%', rating: 5 },
    { rank: 3, name: 'محمود سالم', memorized: '8 أجزاء', attendance: '88%', rating: 4 },
    { rank: 4, name: 'نور الهدى', memorized: '7 أجزاء', attendance: '90%', rating: 4 },
    { rank: 5, name: 'سارة أحمد', memorized: '6 أجزاء', attendance: '87%', rating: 4 },
]

const recentNotifications: Notification[] = [
    {
        id: '1',
        message: 'أحمد محمد اكمل حفظ جزء جديد كاملاً 🎉',
        type: 'success',
    },
    {
        id: '2',
        message: 'عدد الطلاب الغائبين اليوم: 3 طلاب',
        type: 'warning',
    },
    {
        id: '3',
        message: 'جلسة تقييم الطلاب ستبدأ غداً في الساعة 3 عصراً',
        type: 'info',
    },
    {
        id: '4',
        message: 'الرسوم الشهرية مستحقة لـ 15 طالب',
        type: 'warning',
    },
]

const weeklyAttendanceData = [
    { day: 'الأحد', attendance: 200, total: 240 },
    { day: 'الإثنين', attendance: 215, total: 240 },
    { day: 'الثلاثاء', attendance: 225, total: 240 },
    { day: 'الأربعاء', attendance: 190, total: 240 },
    { day: 'الخميس', attendance: 220, total: 240 },
    { day: 'الجمعة', attendance: 180, total: 240 },
    { day: 'السبت', attendance: 210, total: 240 },
]

export default function Dashboard() {
    const memorizedStats = [
        { surah: 'الفاتحة', percentage: 100 },
        { surah: 'البقرة', percentage: 75 },
        { surah: 'آل عمران', percentage: 50 },
        { surah: 'النساء', percentage: 30 },
    ]

    const avgAttendance = Math.round(
        (weeklyAttendanceData.reduce((sum, d) => sum + d.attendance, 0) /
            weeklyAttendanceData.reduce((sum, d) => sum + d.total, 0)) *
        100
    )

    return (
        <div className="dashboard">
            {/* Stats Row */}
            <div className="stats-row stats-4">
                {statCardsData.map((card, idx) => (
                    <div key={idx} className={`stat-card ${card.color}`}>
                        <div className={`stat-icon-wrap si-${card.color}`}>{card.icon}</div>
                        <div className="stat-body">
                            <div className="stat-val">{card.value.toLocaleString('ar-EG')}</div>
                            <div className="stat-lbl">{card.label}</div>
                            {card.change && (
                                <div className={`stat-chg chg-${card.changeType}`}>
                                    {card.changeType === 'up' ? '📈' : '📉'} {card.change}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Content Grid */}
            <div className="g2">
                {/* Left Column */}
                <div>
                    {/* Weekly Attendance Chart */}
                    <div className="card">
                        <div className="card-head">
                            <span className="card-title">📊 الحضور الأسبوعي</span>
                            <span className="badge bg">{avgAttendance}% متوسط</span>
                        </div>
                        <div className="card-body">
                            <div className="bar-chart">
                                {weeklyAttendanceData.map((item, idx) => {
                                    const percentage = (item.attendance / item.total) * 100
                                    return (
                                        <div key={idx} className="bar-item">
                                            <div className="bar-container">
                                                <div
                                                    className="bar"
                                                    style={{ height: `${percentage}%` }}
                                                    title={`${item.attendance}/${item.total}`}
                                                />
                                            </div>
                                            <div className="bar-label">{item.day}</div>
                                            <div className="bar-value">{Math.round(percentage)}%</div>
                                        </div>
                                    )
                                })}
                            </div>
                        </div>
                    </div>

                    {/* Top Students Table */}
                    <div className="card">
                        <div className="card-head">
                            <span className="card-title">⭐ أوائل الطلاب</span>
                        </div>
                        <div className="tbl-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>#</th>
                                        <th>الطالب</th>
                                        <th>المحفوظ</th>
                                        <th>الحضور</th>
                                        <th>التقييم</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {topStudents.map((student) => (
                                        <tr key={student.rank}>
                                            <td className="td-name">{student.rank}</td>
                                            <td className="td-name">{student.name}</td>
                                            <td>{student.memorized}</td>
                                            <td>{student.attendance}</td>
                                            <td>
                                                <div className="rating">
                                                    {[...Array(5)].map((_, i) => (
                                                        <span
                                                            key={i}
                                                            className={i < student.rating ? 'star filled' : 'star'}
                                                        >
                                                            ⭐
                                                        </span>
                                                    ))}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>

                {/* Right Column */}
                <div>
                    {/* Memorization Progress */}
                    <div className="card">
                        <div className="card-head">
                            <span className="card-title">📈 تقدم الحفظ الإجمالي</span>
                        </div>
                        <div className="card-body">
                            <div className="progress-list">
                                {memorizedStats.map((item, idx) => (
                                    <div key={idx} className="progress-item">
                                        <div className="progress-header">
                                            <span className="progress-label">{item.surah}</span>
                                            <span className="progress-percent">{item.percentage}%</span>
                                        </div>
                                        <div className="progress-bar-container">
                                            <div
                                                className="progress-bar"
                                                style={{ width: `${item.percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Recent Notifications */}
                    <div className="card">
                        <div className="card-head">
                            <span className="card-title">🔔 آخر الإشعارات</span>
                            <span className="badge br">{recentNotifications.length}</span>
                        </div>
                        <div className="card-body notification-list">
                            {recentNotifications.map((notif) => (
                                <div key={notif.id} className={`notification-item notif-${notif.type}`}>
                                    <span className="notif-icon">
                                        {notif.type === 'success' && '✓'}
                                        {notif.type === 'warning' && '⚠️'}
                                        {notif.type === 'info' && 'ℹ️'}
                                    </span>
                                    <span className="notif-text">{notif.message}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
