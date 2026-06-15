# WorkforceOS — Enterprise Schedule Tracker
**MERN Stack** · MongoDB · Express · React · Node.js

A full-stack enterprise productivity app built from the Stitch design system, featuring task management, schedule tracking, habit building, goal setting, and personal analytics.

---

## Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or Atlas)

### 1. Backend Setup
```bash
cd backend
cp .env.example .env          # edit MONGO_URI if needed
npm install
npm run seed                   # loads demo data (alex@workforceos.com / password123)
npm run dev                    # starts on port 5000
```

### 2. Frontend Setup
```bash
cd frontend
npm install
npm start                      # starts on port 3000
```

Open **http://localhost:3000** and log in with the demo account.

---

## Features

| Module | What it does |
|---|---|
| **Dashboard** | KPI cards, completion trend chart, priority breakdown, active tasks & goal progress |
| **Schedule** | Week-view calendar + list view, full CRUD for events, category color-coding |
| **Tasks** | Filterable table, inline status updates, priority bar indicators, due-date warnings |
| **Habits & Goals** | Daily habit check-ins with streak tracking; goal milestones with auto-progress |
| **Analytics** | Area charts, bar charts, pie charts, weekly trend, hours-by-category, AI summary card |

---

## Tech Stack

### Backend (`/backend`)
- **Express.js** REST API
- **Mongoose** ODM for MongoDB
- **JWT** authentication (7-day tokens)
- **bcryptjs** password hashing
- Routes: `/api/auth` · `/api/tasks` · `/api/schedule` · `/api/habits` · `/api/goals` · `/api/analytics`

### Frontend (`/frontend`)
- **React 18** with React Router v6
- **Recharts** for all data visualizations
- **Axios** with request/response interceptors
- **Lucide React** icons + Material Symbols
- Design system: *Precision Operations* (navy + orange, Inter font, glassmorphism)

---

## Environment Variables

**backend/.env**
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/workforceos
JWT_SECRET=your_secret_here
CLIENT_URL=http://localhost:3000
```

**frontend** — uses `proxy` in `package.json` pointing to `localhost:5000`; no extra config needed for local dev.  
For production, set `REACT_APP_API_URL=https://your-api.com/api`.

---

## API Reference

### Auth
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login → JWT |
| GET | `/api/auth/me` | Current user |

### Tasks
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | List (filter by status/priority/category) |
| POST | `/api/tasks` | Create task |
| PUT | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| GET | `/api/tasks/stats/summary` | Status/priority counts |

### Schedule, Habits, Goals — standard CRUD at `/api/schedule`, `/api/habits`, `/api/goals`

### Analytics
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics/dashboard` | All KPIs + chart data |
| GET | `/api/analytics/productivity?range=30d` | Trend data (7d/30d/90d) |

---

## Demo Account
- **Email:** alex@workforceos.com  
- **Password:** password123

Run `npm run seed` from the backend directory to (re)generate demo data.
