export type ThemePreference = "light" | "dark";

export interface UserPreferences {
  theme: ThemePreference;
  updatedAt: string;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: "light",
  updatedAt: new Date(0).toISOString(),
};

function getCurrentUserId(): string {
  try {
    const raw = localStorage.getItem("authUser");
    if (!raw) return "guest";
    const user = JSON.parse(raw);
    return user?.id || user?.email || "guest";
  } catch {
    return "guest";
  }
}

function getPreferencesKey(userId: string): string {
  return `web:userPreferences:${userId}`;
}

function readRawPreferences(userId: string): UserPreferences | null {
  try {
    const raw = localStorage.getItem(getPreferencesKey(userId));
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.theme === "light" || parsed?.theme === "dark") {
      return {
        theme: parsed.theme,
        updatedAt: parsed.updatedAt || new Date().toISOString(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function getUserPreferences(): UserPreferences {
  const currentUserId = getCurrentUserId();
  const currentUserPrefs = readRawPreferences(currentUserId);
  if (currentUserPrefs) return currentUserPrefs;

  // Fallback to guest preferences for pre-login usage
  const guestPrefs = readRawPreferences("guest");
  if (guestPrefs) return guestPrefs;

  return DEFAULT_PREFERENCES;
}

export function saveUserPreferences(
  partial: Partial<UserPreferences>,
): UserPreferences {
  const current = getUserPreferences();
  const next: UserPreferences = {
    ...current,
    ...partial,
    updatedAt: new Date().toISOString(),
  };

  const currentUserId = getCurrentUserId();
  localStorage.setItem(getPreferencesKey(currentUserId), JSON.stringify(next));

  // If logged out, keep guest key updated for login page preferences as well.
  if (currentUserId === "guest") {
    localStorage.setItem(getPreferencesKey("guest"), JSON.stringify(next));
  }

  return next;
}
