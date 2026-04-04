# 🚀 Quick Start: Testing the Login Page

## Start the App

```bash
cd /Users/sif/Desktop/projects/quran-1/quran-app
npm run dev
```

**Output:**

```
VITE v8.0.3  ready in 135 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## Access the App

Open browser: **http://localhost:5173**

You'll see the **Login page** (redirected automatically)

## Test Demo Login

### Option 1: Demo Button

1. Click **"🎯 دخول تجريبي"** button
2. Loading... (500ms)
3. ✅ Redirects to Dashboard

### Option 2: Manual Login

1. **Email:** `admin@school.com`
2. **Password:** `password123` (any password)
3. Click **"تسجيل الدخول"** button
4. ✅ Redirects to Dashboard

## Dashboard Features

After login, you'll see:

### **Sidebar (Left)**

- Navigation menu with 6 categories
- User info at bottom:
  - Avatar: "أ" (first letter of name)
  - Name: "أحمد محمد"
  - Role: "Super Admin"

### **Topbar (Right)**

- Search bar
- Notifications dropdown
- Messages button
- User menu:
  - Shows "أحمد محمد" with avatar
  - Click to open dropdown
  - Click "🚪 تسجيل الخروج" to logout

### **Main Content**

- 4 stat cards (Students, Attendance, Active, Teachers)
- Weekly attendance chart
- Top students leaderboard
- Memorization progress
- Recent notifications

## Test Logout

1. Click **user avatar** in Topbar (top-right)
2. Click **"🚪 تسجيل الخروج"** (Logout)
3. ✅ Redirected to Login page
4. Sidebar + Dashboard disappear

## Test Session Persistence

1. **Login** to dashboard
2. **Refresh page** (Cmd+R or Ctrl+R)
3. ✅ **Stay logged in** - Session restored!
4. Topbar + Sidebar still show

To **clear session:**

- Click logout OR
- Open DevTools → Application → localStorage
- Delete `authToken` and `authUser`
- Refresh → back to login page

## Build for Production

```bash
npm run build
```

**Output:**

```
✓ built in 136ms

dist/index.html                   0.45 kB │ gzip:  0.29 kB
dist/assets/index-DsKCZouD.css   28.89 kB │ gzip:  6.41 kB
dist/assets/index-DsKCZouD.js   303.01 kB │ gzip: 95.16 kB
```

## Troubleshooting

### **Login button doesn't work?**

- Check browser console (F12)
- Ensure URL is `/login`
- Try demo button first

### **Still seeing Hello World?**

- App.tsx didn't refresh
- Hard refresh: Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)

### **User info not showing?**

- Open DevTools → Application → localStorage
- Check `authUser` has user data
- Clear cache and re-login

### **Sidebar navigation shows "Dashboard"?**

- These are placeholder routes
- Only Dashboard (home) is implemented in Phase 1
- Other pages coming in Phase 2

## Architecture Overview

```
Step 1: User navigates to app
         ↓
Step 2: AuthContext checks localStorage
         ↓
Step 3a: Session exists?
         └─→ Restore user → Show Dashboard

Step 3b: No session?
         └─→ Redirect to Login page

Step 4: User submits login form
        ↓
Step 5: AuthContext.login() called
        ├─ Validate email format
        ├─ Create mock user + token
        ├─ Store in localStorage
        └─ Update auth state
        ↓
Step 6: Update global auth state
        ↓
Step 7: Navigate to dashboard
        ↓
Step 8: ProtectedRoute validates auth
        └─→ Render Layout + Dashboard
```

## File Locations

**To check auth code:**

- Context: `src/contexts/AuthContext.tsx`
- Login Page: `src/pages/Login.tsx`
- Protected Route: `src/components/ProtectedRoute.tsx`
- Router: `src/router.tsx`

**To edit styling:**

- Login CSS: `src/pages/Login.css`
- Topbar CSS: `src/components/Layout/Topbar.css`
- Sidebar CSS: `src/components/Layout/Sidebar.css`

## What's Next?

**Phase 2 Features:**

1. ✅ Login page ← **YOU ARE HERE**
2. ⏳ Students page
3. ⏳ Attendance tracking
4. ⏳ Memorization recorder
5. ⏳ Real API integration
6. ⏳ WebSocket real-time updates

## API Integration (When Ready)

Replace mock login with real API:

```tsx
// In src/contexts/AuthContext.tsx
const login = async (email: string, password: string) => {
  const response = await apiService.post("/auth/login", {
    email,
    password,
  });

  const { token, user } = response.data;
  localStorage.setItem("authToken", token);
  localStorage.setItem("authUser", JSON.stringify(user));
  setToken(token);
  setUser(user);
};
```

## Performance

- **Page Load:** ~200ms
- **Login Submit:** 500ms (mock delay)
- **Session Restore:** <50ms
- **Bundle Size:** 95 KB (gzipped)

---

**Enjoy testing! 🎉**

Questions? Check:

- `LOGIN_IMPLEMENTATION.md` - Detailed docs
- `LOGIN_SUMMARY.md` - Architecture overview
- TypeScript types in `AuthContext.tsx`
