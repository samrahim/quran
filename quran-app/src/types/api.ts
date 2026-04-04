/**
 * Base API Types
 * Common types used across API responses
 */

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    limit: number;
    offset: number;
    total: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

/**
 * User Authentication Types
 */
export interface UserRole {
  id: string;
  email: string;
  name: string;
  role:
    | "super_admin"
    | "school_admin"
    | "supervisor"
    | "teacher"
    | "accountant";
  school_id?: string;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  token: string;
  refresh_token: string;
  user: UserRole;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

/**
 * Student Types
 */
export interface Student {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  gender?: "male" | "female";
  date_of_birth?: string;
  status: "active" | "inactive" | "archived";
  memorized_parts?: string;
  is_archived?: boolean;
  created_at: string;
  updated_at: string;
}

export interface StudentGroup {
  id: string;
  student_id: string;
  group_id: string;
  is_primary: boolean;
  start_date: string;
  end_date?: string;
  created_at: string;
}

/**
 * Teacher Types
 */
export interface Teacher {
  id: string;
  name: string;
  email: string;
  phone?: string;
  specialization?: string;
  status: "active" | "inactive" | "archived";
  is_archived?: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Group Types
 */
export interface Group {
  id: string;
  name: string;
  level?: string;
  teacher_id?: string;
  schedule?: string;
  status: "active" | "inactive" | "archived";
  is_archived?: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Attendance Types
 */
export interface AttendanceRecord {
  id: string;
  student_id: string;
  group_id: string;
  date: string;
  status: "present" | "absent" | "excused";
  notes?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Memorization Types
 */
export interface MemorizationRecord {
  id: string;
  student_id: string;
  surah?: string;
  verses?: string;
  type: "new" | "review" | "test";
  grade?: number;
  date: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Academic Types
 */
export interface AcademicYear {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  created_at: string;
  updated_at: string;
}

export interface Exam {
  id: string;
  name: string;
  academic_year_id: string;
  group_id: string;
  date: string;
  total_marks?: number;
  created_at: string;
  updated_at: string;
}

export interface ExamResult {
  id: string;
  exam_id: string;
  student_id: string;
  marks: number;
  status: "pass" | "fail";
  created_at: string;
  updated_at: string;
}

/**
 * Financial Types
 */
export interface StudentFees {
  id: string;
  student_id: string;
  amount: number;
  due_date: string;
  status: "pending" | "paid" | "overdue" | "waived";
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  fees_id: string;
  amount: number;
  payment_date: string;
  method: "cash" | "cheque" | "bank_transfer" | "other";
  reference?: string;
  created_at: string;
  updated_at: string;
}

/**
 * Audit Types
 */
export interface AuditLog {
  id: string;
  user_id: string;
  action: "INSERT" | "UPDATE" | "DELETE" | "ARCHIVE";
  table_name: string;
  record_id: string;
  old_values?: any;
  new_values?: any;
  timestamp: string;
}

/**
 * Settings Types
 */
export interface SchoolSettings {
  id: string;
  school_name: string;
  admin_email: string;
  address?: string;
  phone?: string;
  logo_url?: string;
  monthly_fee: number;
  late_fee: number;
  created_at: string;
  updated_at: string;
}
