import { apiService } from "./api";

/**
 * Student API Response Types
 */
export interface Student {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  gender?: string;
  date_of_birth?: string;
  status: "active" | "inactive" | "archived";
  memorized_parts?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateStudentRequest {
  full_name: string;
  email?: string;
  phone?: string;
  gender?: string;
  date_of_birth?: string;
  status?: string;
  memorized_parts?: string;
}

export interface UpdateStudentRequest {
  full_name?: string;
  email?: string;
  phone?: string;
  gender?: string;
  date_of_birth?: string;
  status?: string;
  memorized_parts?: string;
}

export interface StudentFilters {
  search?: string;
  group_id?: string;
  status?: "active" | "inactive";
  gender?: "male" | "female";
  include_archived?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    limit: number;
    offset: number;
    total: number;
  };
}

export interface StudentGroup {
  id: string;
  student_id: string;
  group_id: string;
  is_primary: boolean;
  created_at: string;
  end_date?: string;
}

/**
 * Student Service - Handles all student-related API calls
 */
class StudentService {
  /**
   * Get paginated list of students with optional filters
   */
  async getStudents(
    filters?: StudentFilters,
    limit: number = 20,
    offset: number = 0,
  ): Promise<PaginatedResponse<Student>> {
    const params = new URLSearchParams();
    if (filters?.search) params.append("search", filters.search);
    if (filters?.group_id) params.append("group_id", filters.group_id);
    if (filters?.status) params.append("status", filters.status);
    if (filters?.gender) params.append("gender", filters.gender);
    if (filters?.include_archived) params.append("include_archived", "1");
    params.append("limit", limit.toString());
    params.append("offset", offset.toString());

    return apiService.get(`/students?${params.toString()}`);
  }

  /**
   * Get a single student by ID
   */
  async getStudent(id: string): Promise<Student> {
    return apiService.get(`/students/${id}`);
  }

  /**
   * Create a new student
   * @param data Student creation data
   * @param schoolId Optional school ID (required for super_admin users)
   */
  async createStudent(
    data: CreateStudentRequest,
    schoolId?: string,
  ): Promise<Student> {
    const url = schoolId ? `/students?school_id=${schoolId}` : "/students";
    return apiService.post(url, data);
  }

  /**
   * Update an existing student
   */
  async updateStudent(
    id: string,
    data: UpdateStudentRequest,
  ): Promise<Student> {
    return apiService.put(`/students/${id}`, data);
  }

  /**
   * Archive a student (soft delete)
   */
  async archiveStudent(id: string): Promise<{ message: string }> {
    return apiService.patch(`/students/${id}/archive`, {});
  }

  /**
   * Get groups a student is enrolled in
   */
  async getStudentGroups(studentId: string, currentOnly: boolean = false) {
    const params = currentOnly ? "?current=1" : "";
    return apiService.get(`/students/${studentId}/groups${params}`);
  }

  /**
   * Add student to a group
   */
  async addToGroup(
    studentId: string,
    groupId: string,
    isPrimary: boolean = false,
  ): Promise<StudentGroup> {
    return apiService.post(`/students/${studentId}/groups`, {
      group_id: groupId,
      is_primary: isPrimary,
    });
  }

  /**
   * Remove student from a group
   */
  async removeFromGroup(membershipId: string, endDate?: string) {
    return apiService.patch(`/student-groups/${membershipId}/close`, {
      end_date: endDate,
    });
  }

  /**
   * Get student memorization history
   */
  async getMemorization(studentId: string) {
    return apiService.get(`/students/${studentId}/memorization`);
  }

  /**
   * Record new memorization for student
   */
  async recordMemorization(
    studentId: string,
    data: {
      surah?: string;
      verses?: string;
      type: string;
      grade?: number;
      notes?: string;
    },
  ) {
    return apiService.post(`/students/${studentId}/memorization`, data);
  }
}

// Export singleton instance
export const studentService = new StudentService();

export default studentService;
