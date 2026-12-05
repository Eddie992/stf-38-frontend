# STF38 Clock In/Out Frontend

A modern React frontend for employee time tracking with clock in/out functionality, built with Vite.

## 🚀 Quick Start

### Development Mode (with Mock Data)

```bash
npm run dev
```

The app will run on `http://localhost:5173`

### Demo Login Credentials

**Employee Account:**
- Username: `employee`
- Password: `demo`

**Supervisor Account:**
- Username: `supervisor`
- Password: `demo`

## 🎨 Features

- ✅ **Employee Dashboard** - Clock in/out, view time records, add notes
- ✅ **Supervisor Dashboard** - Approve/reject time records, view all employees
- ✅ **JWT Authentication** - Secure login with role-based access
- ✅ **Premium Dark Theme** - Modern UI with glassmorphism effects
- ✅ **Fully Responsive** - Works on mobile, tablet, and desktop
- ✅ **Mock Data Mode** - Test the UI without backend connection

## 🔧 Configuration

### Switch Between Mock and Real API

Edit `src/utils/constants.js`:

```javascript
// Set to true for mock data (no backend needed)
export const USE_MOCK_API = true;

// Set to false to connect to Django backend
export const USE_MOCK_API = false;
```

### Update API Endpoints

When connecting to your Django backend, update the endpoints in `src/utils/constants.js`:

```javascript
export const API_BASE_URL = 'http://localhost:8000/api';
```

## 📦 Build for Production

```bash
npm run build
```

## 🎯 User Flows

### Employee
1. Login with employee credentials
2. Clock in/out with large buttons
3. View personal time records
4. Add notes to time entries
5. See approval status

### Supervisor
1. Login with supervisor credentials
2. Review pending approvals
3. Approve or reject employee records
4. View all employee time records
5. Search and filter records

## 🛠️ Tech Stack

- React 19
- Vite 7
- React Router DOM
- Axios
- date-fns
- JWT Authentication

## 📝 License

© 2025 STF38. All rights reserved.

## Tests

```bash
npm test            # Vitest + React Testing Library, runs in ~5s
npm run test:watch
npm run coverage    # coverage for the Directory feature
```

Tests live next to the code (`*.test.jsx`). `src/test/render.jsx` renders a
component inside the app's real router and toast providers; API calls are
mocked per test with `vi.mock('../api/directory')`.
