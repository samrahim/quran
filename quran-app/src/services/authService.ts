import api from "./api";

/**
 * Login Request payload
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Token Pair Response from backend
 */
export interface TokenPair {
  access_token: string;
  refresh_token: string;
  expires_in: number; // seconds
}

/**
 * User data from /me endpoint
 */
export interface UserResponse {
  id: string;
  email: string;
  name?: string;
  role: string;
  school_id?: string;
  avatar?: string;
}

/**
 * Auth Service - Handles authentication API calls
 */
class AuthService {
  /**
   * Login with email and password
   * @param email User email
   * @param password User password
   * @returns TokenPair with access_token, refresh_token, and expires_in
   */
  async login(email: string, password: string): Promise<TokenPair> {
    const response = await api.post<TokenPair>("/auth/login", {
      email,
      password,
    });
    return response;
  }

  /**
   * Refresh access token using refresh token
   * @param refreshToken The refresh token
   * @returns New TokenPair
   */
  async refresh(refreshToken: string): Promise<TokenPair> {
    const response = await api.post<TokenPair>("/auth/refresh", {
      refresh_token: refreshToken,
    });
    return response;
  }

  /**
   * Get current user data
   * @returns User information
   */
  async me(): Promise<UserResponse> {
    const response = await api.get<UserResponse>("/me");
    return response;
  }

  /**
   * Logout (optional - mainly for cleaning up server-side state)
   */
  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout", {});
    } catch (error) {
      // Logout still succeeds even if API call fails
      console.warn("Logout API call failed:", error);
    }
  }
}

export default new AuthService();
