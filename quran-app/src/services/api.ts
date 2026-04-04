import axios from "axios";
import type {
  AxiosInstance,
  AxiosRequestConfig,
  AxiosResponse,
  AxiosError,
  InternalAxiosRequestConfig,
} from "axios";

// API Response Types
export interface ApiResponse<T = any> {
  data: T;
  meta?: {
    limit?: number;
    offset?: number;
    total?: number;
  };
  error?: string;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

// API Service Configuration
interface ApiServiceConfig {
  baseURL: string;
  timeout?: number;
}

/**
 * Base API Service - Handles all HTTP communication with the backend
 * Includes token management, request/response interceptors, and error handling
 */
class ApiService {
  private client: AxiosInstance;
  private baseURL: string;
  private token: string | null = null;
  private refreshToken: string | null = null;

  constructor(config: ApiServiceConfig) {
    this.baseURL = config.baseURL;
    this.token = localStorage.getItem("authToken");
    this.refreshToken = localStorage.getItem("refreshToken");

    // Create Axios instance
    this.client = axios.create({
      baseURL: config.baseURL,
      timeout: config.timeout || 30000,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    // Setup interceptors
    this.setupRequestInterceptor();
    this.setupResponseInterceptor();
  }

  /**
   * Request Interceptor - Add authorization token to every request
   */
  private setupRequestInterceptor(): void {
    this.client.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error: AxiosError) => {
        return Promise.reject(error);
      },
    );
  }

  /**
   * Response Interceptor - Handle responses and errors globally
   */
  private setupResponseInterceptor(): void {
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      async (error: AxiosError<any>) => {
        const originalRequest = error.config as InternalAxiosRequestConfig & {
          _retry?: boolean;
        };

        // Handle 401 Unauthorized - attempt token refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const refreshed = await this.refreshAuthToken();
            if (refreshed) {
              // Retry original request with new token
              return this.client(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed - clear tokens and redirect to login
            this.clearTokens();
            window.location.href = "/login";
            return Promise.reject(refreshError);
          }
        }

        // Format error response
        const apiError: ApiError = {
          message:
            error.response?.data?.error || error.message || "An error occurred",
          code: error.response?.status?.toString(),
          details: error.response?.data,
        };

        return Promise.reject(apiError);
      },
    );
  }

  /**
   * Attempt to refresh the authentication token
   */
  private async refreshAuthToken(): Promise<boolean> {
    if (!this.refreshToken) {
      return false;
    }

    try {
      const response = await axios.post<{
        token: string;
        refresh_token: string;
      }>(`${this.baseURL}/auth/refresh`, { refresh_token: this.refreshToken });

      const { token, refresh_token } = response.data;
      this.setTokens(token, refresh_token);
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Set authentication tokens and store in localStorage
   */
  setTokens(token: string, refreshToken: string): void {
    this.token = token;
    this.refreshToken = refreshToken;
    localStorage.setItem("authToken", token);
    localStorage.setItem("refreshToken", refreshToken);
  }

  /**
   * Clear authentication tokens
   */
  clearTokens(): void {
    this.token = null;
    this.refreshToken = null;
    localStorage.removeItem("authToken");
    localStorage.removeItem("refreshToken");
  }

  /**
   * Get current authentication token
   */
  getToken(): string | null {
    return this.token;
  }

  /**
   * Check if user is authenticated
   */
  isAuthenticated(): boolean {
    return !!this.token;
  }

  // ============================================================================
  // HTTP Methods
  // ============================================================================

  /**
   * GET request
   */
  async get<T = any>(
    endpoint: string,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const response = await this.client.get<T>(endpoint, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * POST request
   */
  async post<T = any>(
    endpoint: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const response = await this.client.post<T>(endpoint, data, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * PUT request
   */
  async put<T = any>(
    endpoint: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const response = await this.client.put<T>(endpoint, data, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * PATCH request
   */
  async patch<T = any>(
    endpoint: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const response = await this.client.patch<T>(endpoint, data, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * DELETE request
   */
  async delete<T = any>(
    endpoint: string,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const response = await this.client.delete<T>(endpoint, config);
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * Generic request method
   */
  async request<T = any>(
    method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
    endpoint: string,
    data?: any,
    config?: AxiosRequestConfig,
  ): Promise<T> {
    try {
      const response = await this.client.request<T>({
        method,
        url: endpoint,
        data,
        ...config,
      });
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * Format error response
   */
  private formatError(error: any): ApiError {
    // Check if error is already in ApiError format
    if (
      error &&
      typeof error === "object" &&
      "message" in error &&
      typeof error.message === "string"
    ) {
      return error as ApiError;
    }

    if (axios.isAxiosError(error)) {
      return {
        message:
          error.response?.data?.error || error.message || "Request failed",
        code: error.response?.status?.toString(),
        details: error.response?.data,
      };
    }

    return {
      message: error?.message || "An unexpected error occurred",
      code: "UNKNOWN",
    };
  }
}

// Initialize and export API service instance
const apiConfig: ApiServiceConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080",
  timeout: 30000,
};

export const apiService = new ApiService(apiConfig);

// Export default instance
export default apiService;
