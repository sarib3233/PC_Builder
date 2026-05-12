# PC Builder

A full-stack web application for configuring, visualizing, and comparing custom PC builds with real-time performance analysis and bottleneck detection.

## Tech Stack

- **Frontend:** React, React Router, Recharts, Axios
- **Backend:** Node.js, Express
- **Database:** PostgreSQL
- **Authentication:** JSON Web Tokens (JWT), bcrypt

## Features

- **Component Selection** — Browse and select CPUs, GPUs, RAM, storage, motherboards, PSUs, cases, and coolers from a curated catalog
- **Build Configuration** — Assemble a complete PC build with real-time price tracking
- **Performance Estimation** — View estimated FPS at 1080p, 1440p, and 4K across game categories, plus gaming, productivity, and streaming scores
- **Bottleneck Analysis** — Detect compatibility issues (socket/RAM type mismatches), power supply constraints, and imbalanced components
- **Build Management** — Save, view, update, and delete builds tied to your account
- **Build Comparison** — Compare 2-4 saved builds side by side with bar charts and detailed breakdowns
- **User Authentication** — Secure registration and login with JWT tokens

## Project Structure

```
├── server/              # Node.js + Express backend
│   ├── src/
│   │   ├── db/          # Database pool, schema, seed data
│   │   ├── middleware/  # JWT auth middleware
│   │   ├── routes/      # API route handlers
│   │   ├── utils/       # Performance analysis engine
│   │   └── index.js     # Express server entry point
│   └── package.json
├── client/              # React frontend
│   ├── src/
│   │   ├── components/  # Shared UI components
│   │   ├── context/     # Auth context provider
│   │   ├── pages/       # Route page components
│   │   ├── services/    # API service layer
│   │   └── index.css    # Global styles
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+
- PostgreSQL 14+

### Setup

1. **Database**

```bash
createdb pcbuilder
psql -d pcbuilder -c "CREATE USER pcbuilder WITH PASSWORD 'pcbuilder123';"
psql -d pcbuilder -c "ALTER DATABASE pcbuilder OWNER TO pcbuilder;"
```

2. **Server**

```bash
cd server
cp .env.example .env   # or create .env with DATABASE_URL, JWT_SECRET, PORT
npm install
npm run seed            # creates tables and populates component data
npm run dev
```

3. **Client**

```bash
cd client
npm install
npm start
```

The app runs on `http://localhost:3000` with the API on `http://localhost:5000`.

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Create account |
| POST | `/api/auth/login` | No | Sign in |
| GET | `/api/auth/me` | Yes | Get current user |
| GET | `/api/components` | No | List components (filterable) |
| GET | `/api/components/categories` | No | List component categories |
| GET | `/api/components/:id` | No | Get component details |
| GET | `/api/builds` | Yes | List user's builds |
| POST | `/api/builds` | Yes | Create a build |
| GET | `/api/builds/:id` | Yes | Get build details + analysis |
| PUT | `/api/builds/:id` | Yes | Update a build |
| DELETE | `/api/builds/:id` | Yes | Delete a build |
| POST | `/api/builds/compare` | Yes | Compare multiple builds |
| POST | `/api/builds/analyze` | No | Analyze components (no save) |
