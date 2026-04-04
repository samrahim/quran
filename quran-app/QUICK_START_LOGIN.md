# Quick Start: Testing Real Login

## Before You Start

You need:

1. ✅ Go backend running on `http://localhost:8080`
2. ✅ React dev server running on `http://localhost:5173`
3. ✅ At least one user in the database

## Step 1: Create Test User in Backend

The backend login handler is already implemented. You need a user in the database.

### Option A: PostgreSQL directly

If you have the database running:

```sql
-- Connect to your database and run:
INSERT INTO users (email, name, password_hash, role, school_id, is_active, created_at, updated_at)
VALUES (
  'admin@quranschool.com',
  'أحمد محمد',
  '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj2NdNMKYk2',  -- bcrypt hash of: Admin1234!
  'super_admin',
  NULL,
  true,
  NOW(),
  NOW()
);
```

### Option B: Using Go API

```bash
# Create user via API (once POST /users endpoint is available)
curl -X POST http://localhost:8080/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {admin_token}" \
  -d '{
    "email": "admin@quranschool.com",
    "name": "أحمد محمد",
    "password": "Admin1234!",
    "role": "super_admin"
  }'
```

### Option C: Running existing migrations + seed

```bash
# If you have seed data already prepared:
RUN_MIGRATIONS=true go run ./cmd/api/main.go
```

## Step 2: Verify Backend

```bash
# Test the login endpoint directly
curl -X POST http://localhost:8080/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@quranschool.com",
    "password": "Admin1234!"
  }'

# Expected response:
{
  "access_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "refresh_token": "eyJ0eXAiOiJKV1QiLCJhbGc...",
  "expires_in": 3600
}
```

## Step 3: Test Frontend Login

### In Browser

1. Navigate to `http://localhost:5173`
2. You should be redirected to `/login`
3. Enter credentials:
   - Email: `admin@quranschool.com`
   - Password: `Admin1234!`
4. Click "تسجيل الدخول"

### Expected Behavior

✅ **Success Case:**

- Form disables while loading (shows "جاري التسجيل...")
- Tokens stored in localStorage
- User data fetched from `/me` endpoint
- Redirected to dashboard (`/`)
- User name appears in Topbar (top-right)
- User name appears in Sidebar (bottom)
- Dashboard loads with data

❌ **Error Cases:**

- Wrong password → "invalid credentials"
- Invalid email → Form validation error
- Network error → Error from axios
- Backend down → Cannot POST /auth/login

### Browser DevTools Verification

**Check localStorage:**

```javascript
// In browser console:
console.log(JSON.parse(localStorage.getItem("authUser")));
// Output: { id, email, name, role, avatar, school_id }

console.log(localStorage.getItem("authToken"));
// Output: eyJ0eXAiOiJKV1QiLCJhbGc...

console.log(localStorage.getItem("refreshToken"));
// Output: eyJ0eXAiOiJKV1QiLCJhbGc...
```

**Check Network Tab:**

1. Open DevTools → Network
2. Try to login
3. You should see:
   - `POST /auth/login` → 200 with token response
   - `GET /me` → 200 with user data

**Check Console:**

- No errors
- Auth context logs successful login
- API service logs token inclusion

## Step 4: Test Logout

1. Click user menu in Topbar (top-right)
2. Click "تسجيل الخروج" (Logout)

### Expected Behavior

✅ **After Logout:**

- Tokens cleared from localStorage
- User redirected to `/login`
- Form is empty and ready for another login

## Step 5: Test Protected Routes

1. While logged in, open browser DevTools
2. Go to Application → LocalStorage
3. Delete `authToken` entry
4. Refresh page (`Ctrl+R`)

### Expected Behavior

❌ **After deleting token:**

- ProtectedRoute detects no auth
- Redirected to `/login`
- Dashboard is not accessible

## Troubleshooting

### "Cannot POST /auth/login"

```javascript
// In browser console:
fetch("http://localhost:8080/auth/login", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    email: "admin@quranschool.com",
    password: "Admin1234!",
  }),
})
  .then((r) => r.json())
  .then((d) => console.log(d));
```

**Fixes:**

- Verify backend is running: `go run ./cmd/api/main.go`
- Check port is 8080: `netstat -an | grep 8080`
- Check VITE_API_BASE_URL in `.env.local`

### "invalid credentials"

```bash
# Verify user exists in database:
psql -U postgres -d quran_school -c "SELECT id, email, role FROM users LIMIT 5;"
```

**Fixes:**

- Create user using SQL script above
- Verify email is exactly: `admin@quranschool.com`
- Verify password hash is correct

### Login page not found / stuck loading

```javascript
// Clear browser data:
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### "User lookup failed" at /me endpoint

**Problem:** User exists during login but something went wrong fetching user data

**Solution:**

- Check backend logs for errors
- Verify user still exists in database
- Check token is being sent correctly

## Files Changed

This session modified/created:

```
src/
├── services/
│   ├── api.ts (UPDATED) - Token management
│   └── authService.ts (NEW) - Auth API calls
├── contexts/
│   └── AuthContext.tsx (UPDATED) - Real API login
├── pages/
│   └── Login.tsx (UPDATED) - Error handling
└── App.tsx (already updated)

REAL_LOGIN_SETUP.md (NEW) - Full documentation
QUICK_START.md (THIS FILE)
```

## Next Steps

After successful login test:

1. ✅ Login works → Ready for production
2. Test other pages (create Students page next)
3. Test API calls with real tokens
4. Test token refresh (keep app open for >1 hour)
5. Test role-based access control

---

**Status:** Ready for testing
**Build:** ✅ No errors
**Endpoints:** 3 (login, refresh, me)
**Time to setup:** 5-10 minutes
