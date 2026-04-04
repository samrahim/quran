# React Migration Plan - Quran School Management System

**Document Version:** 1.0  
**Date Created:** April 4, 2026  
**Current Status:** Planning Phase  
**Estimated Duration:** 8-12 weeks  
**Complexity Level:** High

---

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Project Overview](#project-overview)
3. [Current Architecture Analysis](#current-architecture-analysis)
4. [Target Architecture](#target-architecture)
5. [Detailed Component Breakdown](#detailed-component-breakdown)
6. [Project Structure](#project-structure)
7. [Implementation Phases](#implementation-phases)
8. [Technology Stack](#technology-stack)
9. [Migration Guidelines](#migration-guidelines)
10. [Risk Assessment](#risk-assessment)

---

## Executive Summary

This document outlines a comprehensive migration strategy from a **4,750+ line vanilla JavaScript/HTML single-page application** to a **modern React-based architecture**. The current system is a Quran School Management Platform with 17 distinct pages, 11 modal dialogs, and complex state management scattered across inline JavaScript.

**Key Benefits of Migration:**

- ✅ Component reusability and maintainability
- ✅ Centralized state management (Redux/Context API)
- ✅ Better performance through React optimization
- ✅ Type safety with TypeScript
- ✅ Easier testing and debugging
- ✅ Scalability for future features

---

## Project Overview

### Current System Statistics

- **Total HTML Lines:** 4,750+
- **Main Pages:** 17
- **Modal Dialogs:** 11
- **API Endpoints:** 40+
- **UI Components:** 200+
- **Inline JavaScript Functions:** 120+

### Application Scope

**Academic Management:**

- Dashboard with KPIs and statistics
- Student management (enrollment, profiles, status tracking)
- Teacher management (specialization, salary, documents)
- Group/Circle management (Halaqat)
- Academic year and holiday management

**Learning Tracking:**

- Attendance tracking with calendar views
- Quran memorization (Hafiz) tracking with progress maps
- Recitation and Tajweed evaluation
- Exam creation and result management

**Financial Management:**

- Student fees collection and tracking
- Overdue fee alerts
- Teacher payroll and salary calculation
- Expense tracking by category
- Financial reports and summaries

**Administrative:**

- System settings and configuration
- User roles and permissions
- Data backup and import/export
- Notifications and alerts
- Multi-language support (Arabic/English)

---

## Current Architecture Analysis

### Frontend Architecture (Current)

```
Single HTML File (quran_school_connected.html)
├── Embedded CSS (1,200+ lines)
│   ├── CSS Variables (color scheme)
│   ├── Layout styles (sidebar, topbar, main)
│   ├── Component styles (cards, tables, forms, modals)
│   ├── Responsive breakpoints (mobile, tablet)
│   └── RTL utilities for Arabic
├── Inline JavaScript (3,500+ lines)
│   ├── API layer (apiCall, apiGet, apiPost, etc.)
│   ├── Authentication (login, logout, token management)
│   ├── Navigation and page routing
│   ├── Component rendering functions
│   ├── State management (localStorage, global vars)
│   └── Event handlers
└── HTML Markup (DOM structure)
    ├── Navigation sidebar
    ├── Top bar
    ├── Content area with 17 pages
    └── 11 modal dialogs

Backend: Go API (internal/handler, internal/store)
Database: PostgreSQL with RLS (Row-Level Security)
```

### Issues Identified

1. **Monolithic Structure:** All code in single file
2. **State Management:** Scattered across localStorage and global variables
3. **No Component Isolation:** Styling tightly coupled to HTML
4. **Difficult to Test:** Inline event handlers hard to unit test
5. **Performance:** Re-renders entire page on navigation
6. **Code Duplication:** Similar patterns repeated across pages
7. **Error Handling:** Inconsistent error messaging
8. **No Type Safety:** JavaScript without typing

---

## Target Architecture

### React Architecture (Target)

```
src/
├── index.tsx
├── App.tsx
├── contexts/
│   ├── AuthContext.tsx
│   ├── AppContext.tsx
│   └── NotificationContext.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── useApi.ts
│   ├── usePagination.ts
│   └── useLocalStorage.ts
├── pages/
│   ├── Dashboard.tsx
│   ├── Students.tsx
│   ├── Attendance.tsx
│   ├── ... (17 pages total)
│   └── Settings.tsx
├── components/
│   ├── Layout/
│   ├── Forms/
│   ├── Tables/
│   ├── Modals/
│   ├── Common/
│   └── ...
├── services/
│   ├── api.ts
│   ├── auth.ts
│   ├── students.ts
│   └── ...
├── store/
│   ├── actions/
│   ├── reducers/
│   └── store.ts (Redux)
├── styles/
│   ├── variables.css
│   ├── global.css
│   └── components/
├── types/
│   ├── api.ts
│   ├── domain.ts
│   └── ...
└── utils/
    ├── formatters.ts
    ├── validators.ts
    └── helpers.ts
```

---

## Detailed Component Breakdown

### 1. LAYOUT COMPONENTS

#### 1.1 App Shell (`components/Layout/AppShell.tsx`)

- **Props:** `children: ReactNode`
- **Dependencies:** Sidebar, Topbar, Navigation
- **Features:**
  - Two-column layout (sidebar + main)
  - Responsive mobile drawer
  - Toast notification container
  - Modal container portal
- **Size:** ~400 lines

```typescript
interface AppShellProps {
  children: React.ReactNode;
  onSidebarToggle?: () => void;
  isSidebarOpen?: boolean;
}

export const AppShell: React.FC<AppShellProps> = ({ children, ... }) => {
  // Layout logic
}
```

#### 1.2 Sidebar (`components/Layout/Sidebar.tsx`)

- **Props:** `isOpen: boolean`, `onClose: () => void`, `currentPage: string`
- **Features:**
  - Navigation links with icons
  - Active page highlighting
  - User profile section
  - Notification badge
  - Responsive collapse on mobile
- **Size:** ~300 lines

Navigation structure:

```
- Dashboard (🏠)
- Students Management (👨‍🎓)
  - Students List
  - Attendance
  - Memorization Tracking
  - Recitation
  - Exams
- Staff Management (👨‍🏫)
  - Teachers
  - Groups/Circles
  - Schedule
- Financial (💳)
  - Student Fees
  - Payroll
  - Expenses
- Academic (🎓)
  - Academic Years
  - Holidays
- Admin (⚙️)
  - Reports
  - Notifications
  - Settings
```

#### 1.3 Topbar (`components/Layout/Topbar.tsx`)

- **Props:** `title: string`, `subtitle?: string`
- **Features:**
  - Page title display
  - Search bar (with debounce)
  - Quick action buttons
  - Notification bell with badge
  - Mobile menu toggle
- **Size:** ~250 lines

#### 1.4 Navigation (`components/Layout/Navigation.tsx`)

- **Props:** `currentPage: string`, `onNavigate: (page: string) => void`
- **State:** Active page tracking
- **Features:**
  - Client-side routing
  - Page transition animations
  - URL synchronization with browser history
- **Size:** ~200 lines

---

### 2. AUTHENTICATION COMPONENTS

#### 2.1 Login Page (`pages/auth/LoginPage.tsx`)

- **Props:** None (uses context)
- **Features:**
  - Email and password form
  - Form validation
  - Error message display
  - Loading state during submission
  - Token storage
- **Size:** ~250 lines

```typescript
interface LoginCredentials {
  email: string;
  password: string;
}

export const LoginPage: React.FC = () => {
  const { login, isLoading, error } = useAuth();
  // Login logic
};
```

#### 2.2 Auth Provider (`contexts/AuthContext.tsx`)

- **State:** User, token, refresh token, loading, error
- **Methods:** login, logout, refresh, updateProfile
- **Hooks:** useAuth()
- **Features:**
  - JWT token management
  - Automatic token refresh
  - Role-based access control (RBAC)
  - Persistent session
- **Size:** ~350 lines

```typescript
interface AuthContextType {
  user: UserRole | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  me: () => Promise<UserRole>;
}
```

---

### 3. PAGE COMPONENTS (17 Pages)

#### 3.1 Dashboard Page (`pages/Dashboard.tsx`)

- **Purpose:** System overview and key metrics
- **Components:**
  - StatCard (4 cards showing KPIs)
  - AttendanceChart (weekly attendance trend)
  - TopStudentsTable
  - MemorizationProgress (progress bar + summary)
  - NotificationList (latest notifications)
- **Data Sources:**
  - Students count, teachers count, present today
  - Memorization statistics
  - Attendance trends
  - Recent notifications
- **Size:** ~450 lines

```typescript
export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load dashboard data: students, groups, attendance, memorization
  }, []);

  return (
    <div className="dashboard-container">
      <StatsRow stats={stats?.stats} />
      <div className="dashboard-grid">
        <AttendanceCard data={stats?.attendanceChart} />
        <MemorizationCard data={stats?.memorization} />
        {/* ... */}
      </div>
    </div>
  );
};
```

#### 3.2 Students Page (`pages/Students/StudentsPage.tsx`)

- **Sub-components:**
  - StudentTable (list with pagination)
  - StudentFilters (search, group, gender, status, age)
  - BulkActions (multi-select add to group)
  - AddStudentModal
- **Features:**
  - CRUD operations
  - Advanced filtering
  - Bulk operations
  - Import/Export (Excel)
  - View student profile
- **Size:** ~600 lines

```typescript
interface StudentFilters {
  search?: string;
  groupId?: string;
  status?: "active" | "inactive";
  gender?: "male" | "female";
  ageMin?: number;
  ageMax?: number;
}

export const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filters, setFilters] = useState<StudentFilters>({});
  // Filtering, sorting, pagination logic
};
```

#### 3.3 Student Detail Modal (`components/Modals/StudentModal.tsx`)

- **Tabs/Sections:**
  1. Enrollment Info (groups, level, status)
  2. Personal Info (name, DOB, gender, nationality, ID)
  3. Account Credentials (username, password - autogenerated)
  4. Health Data (blood type, illnesses)
  5. Contact Info (phone, email)
  6. Parents Status
  7. Guardian Info (search & select existing)
  8. Registration Info (date, level, memorized parts, fees)
- **Size:** ~800 lines

#### 3.4 Attendance Page (`pages/Attendance/AttendancePage.tsx`)

- **Sub-components:**
  - AttendanceForm (group, date selector)
  - AttendanceTable (student list with status buttons)
  - StudentCalendar (month view with attendance status)
  - DailyReport (today's attendance report)
- **Features:**
  - Bulk attendance marking
  - Calendar view with color coding
  - Absence tracking
  - Notes per student
- **Size:** ~550 lines

#### 3.5 Memorization Page (`pages/Memorization/MemorizationPage.tsx`)

- **Sub-components:**
  - MemorizationForm (student, surah, verses, type, grade)
  - QuranMap (30-juz visualization with progress)
  - MemorizationLog (history table)
- **Features:**
  - Track new memorization
  - Review tracking
  - Juz-by-juz progress visualization
  - Tajweed notes
- **Quran Data:** 114 Surahs × 30 Juz mapping
- **Size:** ~500 lines

#### 3.6 Recitation Page (`pages/Recitation/RecitationPage.tsx`)

- **Sub-components:**
  - RecitationForm (tajweed errors, scores)
  - TajweedErrorChecker (checkboxes for common errors)
  - RecitationLog
- **Features:**
  - Tajweed rule tracking (Medd, Ghunna, Qalb, Idgham, Ikhfa, Waqf, etc.)
  - Dual scoring (Hafz + Tajweed out of 10)
- **Size:** ~400 lines

#### 3.7 Exams Page (`pages/Exams/ExamsPage.tsx`)

- **Sub-components:**
  - ExamTable (list with status)
  - AddExamModal
  - ExamResultsModal
- **Features:**
  - Create exams per academic year & group
  - Track exam results
  - Passing/failing status
- **Size:** ~350 lines

#### 3.8 Teachers Page (`pages/Teachers/TeachersPage.tsx`)

- **Components:**
  - TeacherCard (grid view)
  - TeacherSearchFilter
  - AddTeacherModal
- **Features:**
  - Add/edit teacher info
  - Specialization management
  - Salary configuration
  - Bank account details
- **Size:** ~450 lines

#### 3.9 Groups Page (`pages/Groups/GroupsPage.tsx`)

- **Components:**
  - GroupCard (grid with stats)
  - AddGroupModal
  - GroupDetailModal (student management)
- **Features:**
  - Create/edit groups
  - Schedule setup (days + times)
  - Student enrollment
  - Group types (Hafz, Tajweed, etc.)
- **Size:** ~500 lines

#### 3.10 Schedule Page (`pages/Schedule/SchedulePage.tsx`)

- **Components:**
  - ScheduleBoard (weekly grid view)
  - AddScheduleModal
- **Features:**
  - Weekly schedule display
  - Room assignment
  - Class timing
- **Size:** ~300 lines

#### 3.11 Fees Page (`pages/Fees/FeesPage.tsx`)

- **Components:**
  - FeeStats
  - FeePaymentForm
  - FeesTable
  - OverdueTable
- **Features:**
  - Payment recording
  - Multiple payment methods
  - Overdue alerts
  - Payment history
  - Receipt printing
- **Size:** ~500 lines

#### 3.12 Payroll Page (`pages/Payroll/PayrollPage.tsx`)

- **Tabs:**
  1. Run Payroll (monthly processing)
  2. History (payroll records)
  3. Settings (allowances, deductions)
- **Features:**
  - Monthly payroll processing
  - Allowance calculation (housing, transport)
  - Deduction handling (absence, taxes, GOSI)
  - Payslip generation
- **Size:** ~650 lines

#### 3.13 Expenses Page (`pages/Expenses/ExpensesPage.tsx`)

- **Components:**
  - ExpenseForm (category, amount, date)
  - ExpenseStats
  - ExpenseTable
  - CategoryChart
- **Features:**
  - Expense categorization
  - Category-wise statistics
  - Export to Excel
- **Categories:** Utilities, Supplies, Maintenance, Books, Events, Other
- **Size:** ~400 lines

#### 3.14 Reports Page (`pages/Reports/ReportsPage.tsx`)

- **Tabs:**
  1. Overview (KPI summary)
  2. Student Reports (performance by group/month)
  3. Financial Reports (income/expense summary)
- **Features:**
  - Dynamic report generation
  - Export functionality
  - Print-ready formatting
  - Date range filtering
- **Size:** ~500 lines

#### 3.15 Academic Years Page (`pages/Academic/AcademicPage.tsx`)

- **Components:**
  - AcademicYearCard (with status)
  - AddAcademicYearModal
- **Features:**
  - Create academic years
  - Set current year
  - View enrollments & exams per year
- **Size:** ~300 lines

#### 3.16 Holidays Page (`pages/Holidays/HolidaysPage.tsx`)

- **Components:**
  - HolidaysList
  - AddHolidayModal
- **Features:**
  - Define holidays per academic year
  - Holiday types (public, school breaks, exam periods)
- **Size:** ~250 lines

#### 3.17 Settings Page (`pages/Settings/SettingsPage.tsx`)

- **Tabs:**
  1. School Info (name, admin, contact, address)
  2. Fees Settings (monthly fee, registration fee, late penalty)
  3. Payroll Settings (allowance %, deduction %)
  4. Data Management (backup, restore, reset)
- **Features:**
  - Configuration management
  - Data export/import
  - Backup functionality
- **Size:** ~450 lines

#### 3.18 Notifications Page (`pages/Notifications/NotificationsPage.tsx`)

- **Components:**
  - NotificationsList
  - ActionButtons (mark read, clear all)
- **Features:**
  - Notification history
  - Mark as read/unread
  - Clear old notifications
- **Size:** ~200 lines

---

### 4. COMMON COMPONENTS

#### 4.1 Modals

**Modal Shell** (`components/Modals/Modal.tsx`)

- **Props:** `isOpen`, `onClose`, `title`, `children`, `size`
- **Features:** Backdrop blur, animations, keyboard shortcuts
- **Size:** ~200 lines

**Confirm Dialog** (`components/Modals/ConfirmDialog.tsx`)

- **Props:** `title`, `message`, `onConfirm`, `onCancel`
- **Size:** ~150 lines

**Payslip Modal** (`components/Modals/PayslipModal.tsx`)

- **Display:** Salary breakdown, net pay, deductions
- **Features:** Print functionality
- **Size:** ~250 lines

**Student Profile Modal** (`components/Modals/StudentProfileModal.tsx`)

- **Purpose:** Read-only detailed view of student
- **Features:** Print profile, view history
- **Size:** ~350 lines

**Group Detail Modal** (`components/Modals/GroupDetailModal.tsx`)

- **Features:** Add/remove students from group
- **Size:** ~300 lines

#### 4.2 Tables

**DataTable** (`components/Tables/DataTable.tsx`)

- **Generic component for all tables**
- **Props:** `columns`, `data`, `onRowClick`, `rowActions`, `isLoading`, `pagination`
- **Features:**
  - Sorting by column
  - Pagination controls
  - Row selection (checkbox)
  - Loading skeleton
  - Empty state
- **Size:** ~400 lines

```typescript
interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  sortable?: boolean;
  width?: string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  isLoading?: boolean;
  pagination?: PaginationState;
}
```

**StudentTable** (extends DataTable)
**TeacherTable** (extends DataTable)
**TransactionTable** (extends DataTable)

- Each is a specialized wrapper with pre-configured columns
- **Size each:** ~150 lines

#### 4.3 Forms

**TextInput** (`components/Forms/TextInput.tsx`)

- Standard text input with label, error, validation
- **Size:** ~100 lines

**SelectInput** (`components/Forms/SelectInput.tsx`)

- Dropdown with async options loading
- **Size:** ~120 lines

**DateInput** (`components/Forms/DateInput.tsx`)

- Date picker with validation
- **Size:** ~100 lines

**MultiSelectInput** (`components/Forms/MultiSelectInput.tsx`)

- Tag-based multi-select for groups
- **Size:** ~180 lines

**FileUpload** (`components/Forms/FileUpload.tsx`)

- Drag-and-drop file uploader
- Excel import support
- **Size:** ~200 lines

**FormBuilder** (`components/Forms/FormBuilder.tsx`)

- Generic form component from schema
- **Size:** ~300 lines

```typescript
interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'select' | 'date' | ...;
  required?: boolean;
  validation?: (value: any) => string | null;
  options?: Array<{ label: string; value: any }>;
}

interface FormBuilderProps {
  fields: FormField[];
  onSubmit: (data: Record<string, any>) => Promise<void>;
}
```

#### 4.4 Cards & Sections

**StatCard** (`components/Common/StatCard.tsx`)

- **Props:** `icon`, `label`, `value`, `trend`, `color`
- Shows metric with optional change indicator
- **Size:** ~120 lines

**SectionHeader** (`components/Common/SectionHeader.tsx`)

- **Props:** `title`, `subtitle`, `actions`
- **Size:** ~80 lines

**ActionRow** (`components/Common/ActionRow.tsx`)

- Flex container for buttons and filters
- **Size:** ~60 lines

**BulkActionBar** (`components/Common/BulkActionBar.tsx`)

- Shows when items selected
- Selection count + action buttons
- **Size:** ~150 lines

**EmptyState** (`components/Common/EmptyState.tsx`)

- **Props:** `icon`, `title`, `description`, `action`
- Consistent empty state UI
- **Size:** ~100 lines

#### 4.5 Notifications & Feedback

**Toast** (`components/Notifications/Toast.tsx`)

- Auto-dismiss notifications
- **Types:** success, error, warning, info
- **Size:** ~120 lines

**Loading Spinner** (`components/Common/LoadingSpinner.tsx`)

- **Size:** ~80 lines

**Skeleton Loader** (`components/Common/SkeletonLoader.tsx`)

- Content placeholder while loading
- **Size:** ~100 lines

---

### 5. SERVICE LAYER

#### 5.1 API Service (`services/api.ts`)

```typescript
// Base API configuration with interceptors
class ApiService {
  private baseURL: string;
  private token: string | null;

  async request<T>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    endpoint: string,
    data?: any,
  ): Promise<T>;

  // Specific methods
  get<T>(endpoint: string): Promise<T>;
  post<T>(endpoint: string, data: any): Promise<T>;
  put<T>(endpoint: string, data: any): Promise<T>;
  patch<T>(endpoint: string, data: any): Promise<T>;
  delete<T>(endpoint: string): Promise<T>;
}

export const api = new ApiService(process.env.REACT_APP_API_URL);
```

- **Size:** ~250 lines

#### 5.2 Domain Services

**StudentService** (`services/students.ts`)

```typescript
export class StudentService {
  getStudents(filters?: StudentFilters): Promise<PaginatedResponse<Student>>;
  getStudent(id: string): Promise<Student>;
  createStudent(data: CreateStudentRequest): Promise<Student>;
  updateStudent(id: string, data: UpdateStudentRequest): Promise<Student>;
  archiveStudent(id: string): Promise<void>;
  addToGroup(studentId: string, groupId: string): Promise<void>;
  getGroups(studentId: string): Promise<Group[]>;
  exportStudents(): Promise<Blob>;
  importStudents(file: File): Promise<ImportResult>;
}
```

- **Size:** ~200 lines

**AttendanceService** (`services/attendance.ts`)

```typescript
export class AttendanceService {
  getAttendance(groupId: string, date: string): Promise<AttendanceRecord[]>;
  saveAttendance(
    groupId: string,
    date: string,
    records: AttendanceRecord[],
  ): Promise<void>;
  getStudentCalendar(studentId: string, month: string): Promise<CalendarData>;
}
```

- **Size:** ~120 lines

**MemorizationService** (`services/memorization.ts`)

```typescript
export class MemorizationService {
  getProgress(studentId: string): Promise<MemorizationProgress>;
  recordMemorization(
    studentId: string,
    data: MemorizationRecord,
  ): Promise<void>;
  getHistory(studentId: string, limit?: number): Promise<MemorizationRecord[]>;
}
```

- **Size:** ~100 lines

**TeacherService**, **GroupService**, **FeesService**, **PayrollService**, **ExpensesService** - Similar patterns

- **Size each:** ~150-200 lines

---

### 6. HOOKS

#### 6.1 useAuth (`hooks/useAuth.ts`)

```typescript
interface UseAuthReturn {
  user: UserRole | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  me: () => Promise<void>;
}

export const useAuth = (): UseAuthReturn => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
```

- **Size:** ~80 lines

#### 6.2 useApi (`hooks/useApi.ts`)

```typescript
interface UseApiState<T> {
  data: T | null;
  isLoading: boolean;
  error: Error | null;
  isError: boolean;
}

export const useApi = <T,>(
  fetchFn: () => Promise<T>,
  dependencies?: any[]
): UseApiState<T> & { refetch: () => Promise<void> } => {
  const [state, setState] = useState<UseApiState<T>>({
    data: null,
    isLoading: true,
    error: null,
    isError: false
  });

  useEffect(() => {
    fetchFn()
      .then(data => setState({ data, isLoading: false, error: null, isError: false }))
      .catch(error => setState({ data: null, isLoading: false, error, isError: true }));
  }, dependencies);

  return {
    ...state,
    refetch: () => fetchFn().then(...)
  };
};
```

- **Size:** ~150 lines

#### 6.3 usePagination (`hooks/usePagination.ts`)

```typescript
export const usePagination = <T>(items: T[], pageSize: number = 10) => {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(items.length / pageSize);
  const currentItems = items.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  return { currentPage, totalPages, currentItems, setCurrentPage };
};
```

- **Size:** ~80 lines

#### 6.4 useLocalStorage (`hooks/useLocalStorage.ts`)

```typescript
export const useLocalStorage = <T>(
  key: string,
  initialValue: T,
): [T, (value: T | ((val: T) => T)) => void] => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((val: T) => T)) => {
    const valueToStore = value instanceof Function ? value(storedValue) : value;
    setStoredValue(valueToStore);
    window.localStorage.setItem(key, JSON.stringify(valueToStore));
  };

  return [storedValue, setValue];
};
```

- **Size:** ~100 lines

---

## Project Structure

```
quran-app/
├── public/
│   ├── index.html
│   ├── favicon.ico
│   └── manifest.json
├── src/
│   ├── index.tsx                           # App entry point
│   ├── App.tsx                             # Main app component
│   ├── contexts/
│   │   ├── AuthContext.tsx                 # Auth state & methods
│   │   ├── AppContext.tsx                  # Global app state
│   │   └── NotificationContext.tsx         # Toast notifications
│   ├── hooks/                              # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── useApi.ts
│   │   ├── usePagination.ts
│   │   ├── useLocalStorage.ts
│   │   ├── useForm.ts
│   │   └── useDebounce.ts
│   ├── pages/                              # Page components (17)
│   │   ├── auth/
│   │   │   └── LoginPage.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Students/
│   │   │   ├── StudentsPage.tsx
│   │   │   ├── StudentDetail.tsx
│   │   │   └── StudentForm.tsx
│   │   ├── Attendance/
│   │   │   ├── AttendancePage.tsx
│   │   │   ├── StudentCalendar.tsx
│   │   │   └── DailyReport.tsx
│   │   ├── Memorization/
│   │   │   ├── MemorizationPage.tsx
│   │   │   ├── QuranMap.tsx
│   │   │   └── MemorizationLog.tsx
│   │   ├── Recitation/
│   │   │   ├── RecitationPage.tsx
│   │   │   └── TajweedErrorChecker.tsx
│   │   ├── Exams/
│   │   │   ├── ExamsPage.tsx
│   │   │   └── ExamResults.tsx
│   │   ├── Teachers/
│   │   │   ├── TeachersPage.tsx
│   │   │   └── TeacherForm.tsx
│   │   ├── Groups/
│   │   │   ├── GroupsPage.tsx
│   │   │   ├── GroupForm.tsx
│   │   │   └── GroupDetailModal.tsx
│   │   ├── Schedule/
│   │   │   ├── SchedulePage.tsx
│   │   │   └── ScheduleBoard.tsx
│   │   ├── Fees/
│   │   │   ├── FeesPage.tsx
│   │   │   ├── FeePaymentForm.tsx
│   │   │   └── OverdueAlerts.tsx
│   │   ├── Payroll/
│   │   │   ├── PayrollPage.tsx
│   │   │   ├── PayrollRun.tsx
│   │   │   ├── PayslipModal.tsx
│   │   │   └── PayrollSettings.tsx
│   │   ├── Expenses/
│   │   │   ├── ExpensesPage.tsx
│   │   │   ├── ExpenseForm.tsx
│   │   │   └── ExpenseChart.tsx
│   │   ├── Reports/
│   │   │   └── ReportsPage.tsx
│   │   ├── Academic/
│   │   │   └── AcademicPage.tsx
│   │   ├── Holidays/
│   │   │   └── HolidaysPage.tsx
│   │   ├── Notifications/
│   │   │   └── NotificationsPage.tsx
│   │   └── Settings/
│   │       └── SettingsPage.tsx
│   ├── components/
│   │   ├── Layout/
│   │   │   ├── AppShell.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── Topbar.tsx
│   │   │   └── Navigation.tsx
│   │   ├── Modals/
│   │   │   ├── Modal.tsx
│   │   │   ├── ConfirmDialog.tsx
│   │   │   ├── StudentModal.tsx
│   │   │   ├── TeacherModal.tsx
│   │   │   ├── GroupModal.tsx
│   │   │   ├── ExamModal.tsx
│   │   │   ├── PayslipModal.tsx
│   │   │   ├── StudentProfileModal.tsx
│   │   │   ├── GroupDetailModal.tsx
│   │   │   ├── AddScheduleModal.tsx
│   │   │   ├── AddAcademicYearModal.tsx
│   │   │   ├── AddHolidayModal.tsx
│   │   │   └── index.ts                  # Re-exports
│   │   ├── Tables/
│   │   │   ├── DataTable.tsx
│   │   │   ├── StudentTable.tsx
│   │   │   ├── TeacherTable.tsx
│   │   │   ├── TransactionTable.tsx
│   │   │   └── index.ts
│   │   ├── Forms/
│   │   │   ├── TextInput.tsx
│   │   │   ├── SelectInput.tsx
│   │   │   ├── DateInput.tsx
│   │   │   ├── MultiSelectInput.tsx
│   │   │   ├── FileUpload.tsx
│   │   │   ├── FormBuilder.tsx
│   │   │   └── index.ts
│   │   ├── Common/
│   │   │   ├── StatCard.tsx
│   │   │   ├── SectionHeader.tsx
│   │   │   ├── ActionRow.tsx
│   │   │   ├── BulkActionBar.tsx
│   │   │   ├── EmptyState.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── SkeletonLoader.tsx
│   │   │   ├── Badge.tsx
│   │   │   ├── Chip.tsx
│   │   │   ├── ProgressBar.tsx
│   │   │   └── index.ts
│   │   ├── Notifications/
│   │   │   ├── Toast.tsx
│   │   │   ├── ToastContainer.tsx
│   │   │   └── index.ts
│   │   └── Charts/
│   │       ├── BarChart.tsx
│   │       ├── LineChart.tsx
│   │       ├── PieChart.tsx
│   │       └── index.ts
│   ├── services/
│   │   ├── api.ts                        # Base API client
│   │   ├── auth.ts                       # Auth service
│   │   ├── students.ts                   # Student CRUD
│   │   ├── teachers.ts
│   │   ├── groups.ts
│   │   ├── attendance.ts
│   │   ├── memorization.ts
│   │   ├── fees.ts
│   │   ├── payroll.ts
│   │   ├── expenses.ts
│   │   ├── exams.ts
│   │   ├── reports.ts
│   │   ├── academicYears.ts
│   │   └── holidays.ts
│   ├── store/                            # Redux store (optional)
│   │   ├── actions/
│   │   ├── reducers/
│   │   ├── middleware/
│   │   └── store.ts
│   ├── types/
│   │   ├── api.ts                        # API response types
│   │   ├── domain.ts                     # Business domain types
│   │   ├── forms.ts
│   │   └── index.ts
│   ├── utils/
│   │   ├── formatters.ts                 # date, currency, etc.
│   │   ├── validators.ts                 # form validation
│   │   ├── helpers.ts
│   │   ├── constants.ts                  # app constants
│   │   ├── excel.ts                      # Excel export
│   │   ├── pdf.ts                        # PDF generation
│   │   └── arabic.ts                     # RTL utilities
│   ├── styles/
│   │   ├── index.css                     # Global styles
│   │   ├── variables.css                 # CSS custom properties
│   │   ├── layout.css
│   │   ├── components.css
│   │   ├── responsive.css
│   │   ├── animations.css
│   │   └── rtl.css
│   ├── assets/
│   │   ├── images/
│   │   ├── icons/
│   │   └── fonts/
│   └── App.tsx
├── tests/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   ├── pages/
│   └── utils/
├── .env.local.example
├── .env.production
├── .eslintrc.json
├── .prettierrc.json
├── tsconfig.json
├── vite.config.ts
├── package.json
└── README.md
```

---

## Implementation Phases

### Phase 1: Project Setup & Infrastructure (Week 1-2)

**Tasks:**

1. Create React project with Vite
2. Setup TypeScript configuration
3. Configure environment variables
4. Create base project structure
5. Setup routing (React Router)
6. Create Auth context & login page
7. Setup API client with interceptors
8. Create global styles & CSS variables
9. Create base layout (sidebar, topbar, shell)
10. Setup tests framework (Jest + React Testing Library)

**Deliverables:**

- ✅ Working development build
- ✅ Authentication flow
- ✅ Basic layout
- ✅ API client

**Estimated Time:** 80 hours

---

### Phase 2: Dashboard & Navigation (Week 2-3)

**Tasks:**

1. Migrate Dashboard page
2. Implement page navigation/routing
3. Create sidebar navigation component
4. Setup notification system
5. Create common layout components
6. Migrate statistics cards
7. Implement attendance chart
8. Create notification center

**Deliverables:**

- ✅ Dashboard with all KPIs
- ✅ Navigation between all 17 pages
- ✅ Notifications system
- ✅ Page transitions

**Estimated Time:** 60 hours

---

### Phase 3: Student Management (Week 4-5)

**Tasks:**

1. Migrate Students list page
2. Create add/edit student modal (8 sections)
3. Implement student filtering & search
4. Create student profile view
5. Implement bulk upload (Excel import)
6. Create bulk action bar (add to group)
7. Implement Excel export
8. Add view/print student profile

**Deliverables:**

- ✅ Complete student CRUD
- ✅ Excel import/export
- ✅ Student search & filters
- ✅ Bulk operations

**Estimated Time:** 100 hours

---

### Phase 4: Staff Management (Week 5-6)

**Tasks:**

1. Migrate Teachers page
2. Create teacher add/edit form
3. Migrate Groups page
4. Create group form with schedule setup
5. Create group detail modal (manage students)
6. Implement teacher filtering
7. Create schedule page & board view
8. Add schedule management

**Deliverables:**

- ✅ Teacher CRUD
- ✅ Group management
- ✅ Schedule board
- ✅ Group-student relationships

**Estimated Time:** 90 hours

---

### Phase 5: Tracking & Academic (Week 7-8)

**Tasks:**

1. Migrate Attendance page
2. Create attendance marking interface
3. Implement student calendar with attendance history
4. Migrate Memorization page
5. Create Quran map visualization (30 Juz)
6. Implement memorization form & logging
7. Migrate Recitation page
8. Create Tajweed error checker
9. Migrate Exams page
10. Create exam management & results

**Deliverables:**

- ✅ Attendance tracking with calendar
- ✅ Memorization progress visualization
- ✅ Recitation logging with Tajweed tracking
- ✅ Exam management

**Estimated Time:** 120 hours

---

### Phase 6: Financial Management (Week 9-10)

**Tasks:**

1. Migrate Fees page
2. Create fee payment form
3. Implement overdue fee alerts
4. Migrate Payroll page (3 tabs)
5. Create payroll processing form
6. Implement payslip generation & printing
7. Create payroll settings
8. Migrate Expenses page
9. Create expense tracking
10. Implement expense charts & statistics

**Deliverables:**

- ✅ Fees collection & tracking
- ✅ Payroll processing & payslips
- ✅ Expense tracking
- ✅ Financial reports

**Estimated Time:** 110 hours

---

### Phase 7: Reports, Admin & Polish (Week 11-12)

**Tasks:**

1. Migrate Reports page (3 tabs)
2. Implement dynamic report generation
3. Create report export functionality
4. Migrate Settings page (3 tabs)
5. Migrate Academic Years & Holidays
6. Migrate Notifications page
7. Implement comprehensive testing
8. Performance optimization
9. Error handling & edge cases
10. Documentation update

**Deliverables:**

- ✅ Reports generation
- ✅ System settings
- ✅ Data management (backup/restore)
- ✅ Comprehensive testing
- ✅ Performance optimized

**Estimated Time:** 100 hours

---

### Phase 8: QA & Deployment (Week 13)

**Tasks:**

1. Regression testing
2. Browser compatibility testing
3. Performance profiling
4. Security review
5. Accessibility audit (WCAG)
6. Mobile responsiveness check
7. Production build optimization
8. Deploy to staging
9. User acceptance testing
10. Deploy to production

**Deliverables:**

- ✅ Production-ready build
- ✅ All tests passing
- ✅ Performance optimized
- ✅ Live production deployment

**Estimated Time:** 80 hours

**Total Estimated Time: 740 hours (~18-22 weeks for 1 developer)**

---

## Technology Stack

### Frontend

- **React 18+** - UI library
- **TypeScript 5+** - Type safety
- **React Router 6** - Client-side routing
- **Vite** - Build tool (faster than webpack)
- **Redux Toolkit** or **Zustand** - State management
- **React Query** - Data fetching & caching
- **Axios** - HTTP client
- **Tailwind CSS** or **Styled Components** - Styling
- **React Hook Form** - Form management
- **Zod** or **Yup** - Schema validation
- **date-fns** - Date utilities
- **recharts** - Charts & graphs
- **react-excel-workbook** - Excel export
- **jspdf** + **html2canvas** - PDF generation

### Development Tools

- **TypeScript** - Type checking
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **Husky** - Git hooks
- **Jest** - Unit testing
- **React Testing Library** - Component testing
- **Cypress** or **Playwright** - E2E testing
- **Storybook** - Component documentation
- **VS Code** - IDE

### Backend (No Changes)

- **Go 1.21+** - Existing
- **Gin** - Existing web framework
- **PostgreSQL** - Existing database
- **JWT** - Existing auth

---

## Migration Guidelines

### 1. Environment Setup

```bash
# Create project
npm create vite@latest quran-app -- --template react-ts
cd quran-app

# Install dependencies
npm install
npm install -D typescript @types/react @types/react-dom

# Install core libraries
npm install react-router-dom axios zustand react-query zod react-hook-form
npm install date-fns recharts lodash-es
npm install tailwindcss postcss autoprefixer
```

### 2. Directory Structure First

- Create entire folder structure before coding
- Helps identify all needed files upfront

### 3. Types First

- Define all TypeScript interfaces in `types/`
- Ensures consistency across components
- Example:

```typescript
// types/domain.ts
export interface Student {
  id: string;
  full_name: string;
  date_of_birth?: string;
  gender?: "male" | "female";
  phone?: string;
  email?: string;
  national_id?: string;
  address?: string;
  memorized_parts: number;
  monthly_fee: number;
  fee_exemption?: "full" | "partial" | "none";
  status: "active" | "inactive";
  is_archived: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateStudentRequest {
  full_name: string;
  group_ids: string[];
  date_of_birth?: string;
  // ... other fields
}
```

### 4. API Services First

- Create service files before components
- Services handle all API calls
- Components consume services
- Example:

```typescript
// services/students.ts
import { api } from "./api";
import { Student, CreateStudentRequest } from "../types/domain";

export const studentService = {
  getStudents: (params?: any) =>
    api.get<PaginatedResponse<Student>>("/students", { params }),

  getStudent: (id: string) => api.get<Student>(`/students/${id}`),

  createStudent: (data: CreateStudentRequest) =>
    api.post<Student>("/students", data),

  // ... other methods
};
```

### 5. Components Hierarchy

- **Pages** → consume services + manage page state
- **Components** → receive data via props, emit events
- **Hooks** → reusable logic
- Example data flow:

```
Page Component
  ├── useApi (fetch data)
  ├── useState (page state)
  └── Children Components (props + callbacks)
      ├── DataTable
      ├── FilterBar
      └── ActionButtons
```

### 6. Form Handling

Use React Hook Form + Zod for validation:

```typescript
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const studentSchema = z.object({
  full_name: z.string().min(2, 'Name required'),
  email: z.string().email('Valid email required'),
  // ...
});

export const StudentForm = () => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(studentSchema)
  });

  const onSubmit = async (data) => {
    await studentService.createStudent(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input {...register('full_name')} />
      {errors.full_name && <span>{errors.full_name.message}</span>}
      {/* more fields */}
    </form>
  );
};
```

### 7. State Management

- Use Zustand for global state (simpler than Redux)
- Use React Context for auth/theme
- Use React Query for server state

```typescript
// store/studentStore.ts
import { create } from "zustand";

interface StudentStore {
  students: Student[];
  selectedStudents: Set<string>;
  // State
  setStudents: (students: Student[]) => void;
  selectStudent: (id: string) => void;
  // Computed
  selectedCount: () => number;
}

export const useStudentStore = create<StudentStore>((set, get) => ({
  students: [],
  selectedStudents: new Set(),

  setStudents: (students) => set({ students }),
  selectStudent: (id) => {
    const current = get().selectedStudents;
    const next = new Set(current);
    next.has(id) ? next.delete(id) : next.add(id);
    set({ selectedStudents: next });
  },
  selectedCount: () => get().selectedStudents.size,
}));

// In component
const { students, setStudents, selectStudent } = useStudentStore();
```

### 8. Error Handling

- Centralized error handling in API service
- Toast notifications for user feedback
- Proper error typing

```typescript
interface ApiError {
  status: number;
  message: string;
  details?: Record<string, string[]>;
}

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const apiError: ApiError = {
      status: error.response?.status || 500,
      message: error.response?.data?.error || "Unknown error",
      details: error.response?.data?.details,
    };
    return Promise.reject(apiError);
  },
);
```

### 9. Testing Strategy

- Unit tests for utilities & hooks
- Component tests for critical components
- E2E tests for main workflows
- Min 70% coverage target

```typescript
// __tests__/pages/Students.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import { StudentsPage } from '../pages/Students';

describe('StudentsPage', () => {
  it('should load and display students', async () => {
    render(<StudentsPage />);

    await waitFor(() => {
      expect(screen.getByText(/students list/i)).toBeInTheDocument();
    });
  });
});
```

### 10. Performance Optimization

- Lazy load pages with React.lazy()
- Memoize expensive components
- Use virtualization for large lists
- Code splitting by route

```typescript
// App.tsx
const Dashboard = React.lazy(() => import('./pages/Dashboard'));
const Students = React.lazy(() => import('./pages/Students'));

<Suspense fallback={<LoadingSpinner />}>
  <Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/students" element={<Students />} />
  </Routes>
</Suspense>
```

---

## Risk Assessment

### High Risk Items

1. **Data Migration** - No existing React infrastructure
   - _Mitigation:_ Parallel run old & new systems initially
2. **API Compatibility** - Backend changes might be needed
   - _Mitigation:_ Thorough API testing before migration
3. **Performance** - Complex tables with 1000+ rows
   - _Mitigation:_ Implement virtualization & pagination early
4. **RTL Support** - Arabic text & right-to-left layout
   - _Mitigation:_ Test RTL extensively with CSS logical properties

### Medium Risk Items

1. **Browser Compatibility** - IE11 support needed?
   - _Mitigation:_ Test on target browsers; document requirements

2. **Excel Import/Export** - Complex data transformation
   - _Mitigation:_ Use libraries (xlsx, papaparse)

3. **PDF Generation** - Print-friendly layouts
   - _Mitigation:_ Use html2canvas + jspdf

### Low Risk Items

1. **Authentication** - JWT already working in backend
2. **Styling** - CSS framework handles consistency
3. **Routing** - React Router is stable & mature

---

## Success Criteria

- ✅ All 17 pages migrated with identical functionality
- ✅ Zero data loss during migration
- ✅ Performance improvements (FCP < 2s, LCP < 4s)
- ✅ 100% mobile responsive
- ✅ 95%+ test coverage for business logic
- ✅ < 100ms page transition time
- ✅ Accessibility score > 90 (Lighthouse)
- ✅ All original features working better
- ✅ No bugs in production for 2 weeks

---

## Post-Migration Opportunities

1. **Real-time Features** - WebSockets for live attendance
2. **Mobile App** - React Native sharing components
3. **Offline Support** - PWA capabilities
4. **Advanced Analytics** - D3.js visualizations
5. **Notifications** - Push + SMS integration
6. **API Versioning** - Support multiple backend versions
7. **Internationalization** - i18n for multi-language
8. **Dark Mode** - Theme switching
9. **Audit Logging** - Track all user actions
10. **Performance Monitoring** - Sentry integration

---

## References & Resources

- React Docs: https://react.dev
- TypeScript Handbook: https://www.typescriptlang.org/docs/
- React Router: https://reactrouter.com
- Vite Guide: https://vitejs.dev
- Testing Library: https://testing-library.com
- Redux Toolkit: https://redux-toolkit.js.org
- Zustand: https://github.com/pmndrs/zustand
- React Query: https://tanstack.com/query/latest

---

## Appendix A: Component Checklist

### Layout Components

- [ ] AppShell
- [ ] Sidebar
- [ ] Topbar
- [ ] Navigation
- [ ] EmptyState
- [ ] LoadingSpinner

### Page Components (17)

- [ ] Dashboard
- [ ] Students
- [ ] Attendance
- [ ] Memorization
- [ ] Recitation
- [ ] Exams
- [ ] Teachers
- [ ] Groups
- [ ] Schedule
- [ ] Fees
- [ ] Payroll
- [ ] Expenses
- [ ] Reports
- [ ] Academic Years
- [ ] Holidays
- [ ] Notifications
- [ ] Settings

### Modal Components (11)

- [ ] StudentModal
- [ ] TeacherModal
- [ ] GroupModal
- [ ] ExamModal
- [ ] ScheduleModal
- [ ] AcademicYearModal
- [ ] HolidayModal
- [ ] StudentProfileModal
- [ ] GroupDetailModal
- [ ] PayslipModal
- [ ] ConfirmDialog

### Reusable Components

- [ ] DataTable
- [ ] TextInput
- [ ] SelectInput
- [ ] DateInput
- [ ] MultiSelectInput
- [ ] FileUpload
- [ ] FormBuilder
- [ ] StatCard
- [ ] Badge
- [ ] Chip
- [ ] ProgressBar
- [ ] Toast
- [ ] SkeletonLoader

### Services (13)

- [ ] api.ts
- [ ] auth.ts
- [ ] students.ts
- [ ] teachers.ts
- [ ] groups.ts
- [ ] attendance.ts
- [ ] memorization.ts
- [ ] recitation.ts
- [ ] exams.ts
- [ ] fees.ts
- [ ] payroll.ts
- [ ] expenses.ts
- [ ] academics.ts

### Hooks (10+)

- [ ] useAuth
- [ ] useApi
- [ ] usePagination
- [ ] useLocalStorage
- [ ] useForm
- [ ] useDebounce
- [ ] useClickOutside
- [ ] useFetch
- [ ] useAsync
- [ ] useToggle

---

## Appendix B: API Endpoints Summary

```
AUTH
  POST   /auth/login
  POST   /auth/refresh
  POST   /auth/logout
  GET    /me

STUDENTS
  GET    /students
  GET    /students/:id
  POST   /students
  PUT    /students/:id
  PATCH  /students/:id/archive
  GET    /students/:id/groups
  POST   /students/:id/groups
  GET    /students/:id/memorization
  POST   /students/:id/memorization

TEACHERS
  GET    /teachers
  GET    /teachers/:id
  POST   /teachers
  PUT    /teachers/:id
  PATCH  /teachers/:id/archive

GROUPS
  GET    /groups
  GET    /groups/:id
  POST   /groups
  PUT    /groups/:id
  PATCH  /groups/:id/archive
  GET    /groups/:id/attendance
  POST   /groups/:id/attendance

ATTENDANCE
  GET    /students/:id/attendance
  PATCH  /attendance/:id

MEMORIZATION
  GET    /students/:id/memorization
  POST   /students/:id/memorization
  PATCH  /memorization/:id

EXAMS
  GET    /academic-years/:id/exams
  POST   /academic-years/:id/exams
  GET    /exams/:id
  POST   /exams/:id/results

FEES
  GET    /fees
  POST   /fees
  GET    /fees/overdue

PAYROLL
  GET    /payroll
  POST   /payroll/run
  GET    /payroll/:month

EXPENSES
  GET    /expenses
  POST   /expenses

ACADEMIC
  GET    /academic-years
  POST   /academic-years
  GET    /academic-years/:id/enrollments
  POST   /academic-years/:id/enrollments

REPORTS
  GET    /reports/dashboard
  GET    /reports/students
  GET    /reports/financial
```

---

**Document Status:** ✅ COMPLETE  
**Last Updated:** April 4, 2026  
**Next Review:** Upon Phase 1 completion

For questions or clarifications, refer to the original HTML file or backend Go API documentation.
