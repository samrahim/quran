# API Service Documentation

## Overview

The API Service is a centralized HTTP client for communicating with the Quran School Management backend API. It's built on top of Axios and provides:

- ✅ Automatic token management and token refresh
- ✅ Global request/response interceptors
- ✅ Centralized error handling
- ✅ TypeScript support with full type safety
- ✅ Convenient hooks for React components

## Setup

### 1. Install Dependencies

```bash
npm install axios
```

### 2. Configure Environment Variables

Copy `.env.local.example` to `.env.local` and set your API base URL:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_ENV=development
```

## Usage

### Basic API Calls

#### Using `apiService` directly

```typescript
import { apiService } from "@/services/api";

// GET request
const students = await apiService.get("/students");

// POST request
const newStudent = await apiService.post("/students", {
  full_name: "Ahmed Ali",
  email: "ahmed@example.com",
});

// PUT request (full update)
const updated = await apiService.put("/students/123", {
  full_name: "Ahmed Ali Updated",
});

// PATCH request (partial update)
const patched = await apiService.patch("/students/123", {
  status: "active",
});

// DELETE request
await apiService.delete("/students/123");
```

### Using Service Classes

Service classes provide domain-specific methods:

```typescript
import { studentService } from "@/services/students";

// Get paginated students
const response = await studentService.getStudents(
  { status: "active" },
  20, // limit
  0, // offset
);

// Get single student
const student = await studentService.getStudent("student-id");

// Create student
const newStudent = await studentService.createStudent({
  full_name: "Ahmed Ali",
  email: "ahmed@example.com",
});

// Update student
const updated = await studentService.updateStudent("student-id", {
  full_name: "Ahmed Ali Updated",
});

// Archive student
await studentService.archiveStudent("student-id");
```

### Using React Hooks

#### `useApi` - For GET requests

```typescript
import { useApi } from '@/hooks/useApi'
import { studentService } from '@/services/students'

function StudentsList() {
  const { data, isLoading, error, refetch } = useApi(
    () => studentService.getStudents({ status: 'active' }),
    [] // dependencies
  )

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div>
      <button onClick={refetch}>Refresh</button>
      {data?.data.map(student => (
        <div key={student.id}>{student.full_name}</div>
      ))}
    </div>
  )
}
```

#### `useMutation` - For POST/PUT/PATCH/DELETE

```typescript
import { useMutation } from '@/hooks/useApi'
import { studentService } from '@/services/students'

function CreateStudentForm() {
  const { mutate, isLoading, error } = useMutation(
    (data) => studentService.createStudent(data)
  )

  const handleSubmit = async (formData) => {
    try {
      const newStudent = await mutate(formData)
      console.log('Student created:', newStudent)
    } catch (err) {
      console.error('Failed to create student:', err)
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button disabled={isLoading}>
        {isLoading ? 'Creating...' : 'Create'}
      </button>
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
    </form>
  )
}
```

#### `useApiMutation` - Simpler mutation handling

```typescript
import { useApiMutation } from '@/hooks/useApi'

function UpdateStudentForm({ studentId }) {
  const { execute, isLoading, error } = useApiMutation(
    'patch',
    `/students/${studentId}`
  )

  const handleUpdate = async (formData) => {
    try {
      await execute(formData)
      console.log('Updated successfully')
    } catch (err) {
      console.error('Update failed:', err)
    }
  }

  return (
    <form onSubmit={handleUpdate}>
      {/* form fields */}
      <button disabled={isLoading}>Update</button>
      {error && <p style={{ color: 'red' }}>{error.message}</p>}
    </form>
  )
}
```

## Features

### Automatic Token Management

Tokens are automatically:

- ✅ Added to every request header
- ✅ Stored in localStorage
- ✅ Refreshed when expired (401)
- ✅ Cleared on logout

```typescript
// Set tokens after login
apiService.setTokens("auth-token", "refresh-token");

// Check authentication status
if (apiService.isAuthenticated()) {
  // User is logged in
}

// Get current token
const token = apiService.getToken();

// Clear tokens (on logout)
apiService.clearTokens();
```

### Error Handling

Errors are consistently formatted:

```typescript
interface ApiError {
  message: string; // Human-readable error message
  code?: string; // HTTP status code or error code
  details?: any; // Additional error details from server
}

try {
  await apiService.get("/students/invalid-id");
} catch (error) {
  if (error instanceof ApiError) {
    console.log(error.message); // "Student not found"
    console.log(error.code); // "404"
    console.log(error.details); // Server response details
  }
}
```

### Request/Response Interceptors

The service automatically:

1. **Request Interceptor**: Adds Authorization header with token
2. **Response Interceptor**:
   - Handles 401 errors by attempting token refresh
   - Formats error responses consistently
   - Redirects to login if refresh fails

## Creating New Service Classes

To add a new service, follow this pattern:

```typescript
import { apiService } from "./api";

export interface Teacher {
  id: string;
  name: string;
  email: string;
  // ... other fields
}

class TeacherService {
  async getTeachers() {
    return apiService.get("/teachers");
  }

  async getTeacher(id: string): Promise<Teacher> {
    return apiService.get(`/teachers/${id}`);
  }

  async createTeacher(data: Partial<Teacher>) {
    return apiService.post("/teachers", data);
  }

  // ... other methods
}

export const teacherService = new TeacherService();
```

## Best Practices

1. **Create service classes** for each domain (students, teachers, etc.)
2. **Use hooks in components** instead of calling services directly
3. **Handle loading and error states** in UI
4. **Type your responses** with interfaces
5. **Refetch data when needed** using the refetch callback
6. **Use environment variables** for API base URL by environment

## Environment-Specific Configuration

### Development

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_ENV=development
```

### Production

```env
VITE_API_BASE_URL=https://api.quranschool.com
VITE_ENV=production
```

## Troubleshooting

### Token not being sent

- Check that `setTokens()` was called after login
- Verify tokens are stored in localStorage
- Check Authorization header in network tab

### 401 errors keep happening

- Token refresh might be failing
- Check refresh token is valid
- Verify endpoint `/auth/refresh` is working
- Check refresh endpoint response format

### CORS errors

- Backend needs to allow your frontend origin
- Check `Access-Control-Allow-Origin` headers
- Verify backend CORS configuration

## Migration Notes

This API service replaces the inline API functions from the original HTML frontend. All API calls should go through this service for consistency.

## File Structure

```
src/
├── services/
│   ├── api.ts              # Base API client (this file)
│   ├── students.ts         # Student domain service
│   ├── teachers.ts         # Teacher domain service
│   └── ...                 # Other domain services
├── hooks/
│   └── useApi.ts           # API hooks (useApi, useMutation, etc.)
└── types/
    ├── api.ts              # API response types
    └── domain.ts           # Business domain types
```
