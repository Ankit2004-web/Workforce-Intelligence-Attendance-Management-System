# WFIMS Frontend

React 19 single-page application for the Workforce Intelligence & Attendance Management System.

## Stack

- React 19 + Vite 8
- React Router v7
- Axios (API client)
- Recharts (dashboard charts)
- Custom CSS + i18n (English, Hindi, Bengali, Tamil, Telugu)

## Setup

```powershell
npm install
copy .env.example .env
npm run dev
```

Runs at **http://localhost:5173**

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build → `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## Folder layout

```
src/
├── components/     # Shared UI (Sidebar, TopNav, tables, forms, …)
├── pages/          # Feature pages grouped by module
│   ├── Authentication/
│   ├── Dashboard/
│   ├── Attendance/
│   ├── Leave/
│   ├── Employee/
│   ├── Shift/
│   ├── Reports/
│   ├── UserManagement/
│   ├── Notifications/
│   └── Settings/
├── services/       # API calls (authService, attendanceService, …)
├── context/        # AuthContext, NotificationContext, LanguageContext
├── hooks/          # usePermissions, useUserProfile, …
├── mappers/        # API response → UI model mappers
├── i18n/           # Translation files
├── routes/         # Route config & guards
└── utils/          # Validation, formatting helpers
```

## Environment

Create `.env` from `.env.example`:

```
VITE_API_BASE_URL=http://localhost:5000
```

## Related

- Backend API: `../backend/AttendanceSystem/`
- Database: `../database/`
