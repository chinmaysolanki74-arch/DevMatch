# DevMatch — AI-Powered Project Collaboration & Hackathon Hub

<div align="center">

![React](https://img.shields.io/badge/React-18.x-61DAFB?style=for-the-badge&logo=react&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-20.x-339933?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7.x-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-4.x-010101?style=for-the-badge&logo=socket.io&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)

**A full-stack MERN application that leverages AI to help developers brainstorm, form teams, manage projects, and collaborate in real-time.**

[Features](#features) • [Architecture](#architecture) • [Tech Stack](#tech-stack) • [Getting Started](#getting-started) • [API Reference](#api-reference)

</div>

---

## Why DevMatch?

Hackathons and collaborative projects fail at three critical points:
1. **Ideation** — Teams waste hours brainstorming without direction
2. **Team Formation** — Skill mismatches lead to bottlenecks
3. **Task Management** — No clear backlog means duplicated effort

DevMatch solves all three with **AI-powered automation** while providing the real-time collaboration tools teams actually need.

---

## Features

### 1. AI Idea Generator
Generate 3 structured project ideas from a theme/domain using Google Gemini. Each idea comes with:
- Title, tagline, and description
- Recommended tech stack
- MVP feature list
- Complexity rating
- Uniqueness factor

### 2. AI Team Formation
AI analyzes registered users' skills and suggests optimal team compositions based on complementary expertise, role coverage, and project requirements.

### 3. AI Backlog Generator
Provide a project description and the AI generates 12-15 actionable, prioritized tasks ready to drop into your Kanban board — complete with labels, priorities, and descriptions.

### 4. Real-Time Kanban Board
- Drag-and-drop task management with 4 columns (Backlog → Todo → In Progress → Done)
- **Optimistic updates** — UI responds instantly, rolls back on failure
- Real-time sync across all team members via WebSocket
- Built with `@hello-pangea/dnd`

### 5. Project Chat with AI Mentor
- Real-time messaging powered by Socket.io
- Type `@Gemini` followed by any question to get contextual AI help
- Code snippet rendering with syntax highlighting
- Typing indicators and online presence
- Cursor-based pagination for message history

### 6. Cloud File Management
- Drag-and-drop file upload to AWS S3
- **Presigned URL pattern** — server generates upload URL, browser uploads directly to S3 (server never touches file bytes)
- File listing with download/delete actions
- MIME type validation (images, PDFs, ZIPs, documents)

### 7. Authentication & User Profiles
- Clerk-powered auth (OAuth, email/password, MFA)
- Webhook-synced user profiles in MongoDB
- Skills tagging, role preferences, GitHub profile linking
- Searchable user directory for team building

---

## Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     CLIENT (React + Vite)                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐│
│  │  Zustand  │  │ TanStack │  │Socket.io │  │  Clerk  ││
│  │  (UI/DnD) │  │  Query   │  │  Client  │  │  React  ││
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘│
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP / WebSocket
┌───────────────────────┼─────────────────────────────────┐
│               SERVER (Express + Socket.io)                │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────┐│
│  │   Clerk   │  │  Gemini  │  │  AWS S3  │  │  Svix   ││
│  │ Middleware │  │ Service  │  │ Service  │  │Webhooks ││
│  └──────────┘  └──────────┘  └──────────┘  └─────────┘│
│                        │                                 │
│               ┌────────┴────────┐                       │
│               │    MongoDB      │                       │
│               │  (Mongoose ODM) │                       │
│               └─────────────────┘                       │
└─────────────────────────────────────────────────────────┘
```

### Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Presigned URL uploads** | Server never handles file bytes → zero memory pressure, unlimited file sizes within S3 limits |
| **Cursor-based pagination** | Better than offset for real-time chat (no page drift when new messages arrive) |
| **Optimistic Kanban state** | Instant UI feedback; Zustand store + rollback on API failure |
| **Socket rooms per project** | Isolated real-time channels; join on navigate, leave on unmount |
| **Clerk webhooks → MongoDB** | Single source of truth for auth; MongoDB has full user profiles for queries/relations |
| **Structured JSON from Gemini** | `responseMimeType: 'application/json'` ensures parseable AI output |
| **Joi validation (server)** | Fail-fast on malformed input before it hits business logic |
| **Rate limiting per route type** | AI routes (20/min), uploads (10/min), general (100/15min) |

---

## Tech Stack

### Frontend
| Package | Purpose |
|---------|---------|
| React 18 (Vite) | UI framework with HMR |
| Tailwind CSS | Utility-first styling |
| Shadcn/ui | Accessible component primitives |
| React Router DOM v6 | Client-side routing with code splitting |
| Zustand | Lightweight state (Kanban, chat, UI) |
| TanStack Query v5 | Server state, caching, background refetch |
| @hello-pangea/dnd | Drag-and-drop (Kanban board) |
| Socket.io Client | Real-time communication |
| Axios | HTTP client with interceptors |
| Lucide React | Icon library |

### Backend
| Package | Purpose |
|---------|---------|
| Express.js | HTTP framework |
| Mongoose | MongoDB ODM with schema validation |
| Socket.io | WebSocket server |
| @clerk/express | Auth middleware |
| Svix | Webhook signature verification |
| @google/generative-ai | Gemini API client |
| @aws-sdk/client-s3 | S3 operations |
| @aws-sdk/s3-request-presigner | Presigned URL generation |
| Joi | Input validation |
| Winston | Structured logging |
| express-rate-limit | Rate limiting |
| Helmet | Security headers |

---

## Getting Started

> Full step-by-step setup instructions are in [SETUP.md](./SETUP.md)

### Quick Start

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/DevMatch.git
cd DevMatch

# Install dependencies
cd server && npm install
cd ../client && npm install

# Configure environment variables
cp server/.env.example server/.env
cp client/.env.example client/.env

# Fill in your API keys in both .env files (see SETUP.md for details)

# Start development servers (in separate terminals)
cd server && npm run dev
cd client && npm run dev
```

The frontend runs on `http://localhost:5173` and proxies API requests to `http://localhost:5000`.

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/webhook` | Clerk webhook handler (Svix verified) |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/users/me` | Get current user profile |
| PATCH | `/api/users/me` | Update current user profile |
| GET | `/api/users/search?skills=react,node` | Search users by skills |

### Projects
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects` | List user's projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/:id` | Get project details |
| PATCH | `/api/projects/:id` | Update project (owner only) |
| DELETE | `/api/projects/:id` | Delete project (owner only) |
| POST | `/api/projects/join` | Join via invite code |

### Tasks
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/:id/tasks` | Get all tasks for project |
| POST | `/api/projects/:id/tasks` | Create task |
| POST | `/api/projects/:id/tasks/bulk` | Create bulk tasks (AI backlog) |
| PATCH | `/api/tasks/:id` | Update task |
| DELETE | `/api/tasks/:id` | Delete task |
| PATCH | `/api/tasks/reorder` | Reorder tasks (DnD) |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/generate-ideas` | Generate project ideas |
| POST | `/api/ai/form-team` | AI team formation |
| POST | `/api/ai/generate-backlog` | Generate task backlog |
| POST | `/api/ai/mentor` | AI mentor response |

### Upload
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/upload/presigned-url` | Get S3 presigned upload URL |
| GET | `/api/projects/:id/files` | List project files |
| DELETE | `/api/upload/:key` | Delete file from S3 |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/projects/:id/messages` | Get messages (cursor-based) |

---

## Socket.io Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `join-project` | Client → Server | `{ projectId }` | Join project room |
| `leave-project` | Client → Server | `{ projectId }` | Leave project room |
| `send-message` | Client → Server | `{ content, projectId }` | Send chat message |
| `new-message` | Server → Client | `Message` | Broadcast new message |
| `typing` | Client ↔ Server | `{ userId, name, isTyping }` | Typing indicator |
| `ai-typing` | Server → Client | `{ isTyping }` | AI is generating response |
| `task-updated` | Client → Server | `{ task, projectId }` | Task changed (DnD) |
| `task-changed` | Server → Client | `{ task }` | Broadcast task change |

---

## Project Structure

```
DevMatch/
├── client/                    # React frontend
│   ├── src/
│   │   ├── components/       # UI components (ui/, layout/, kanban/, chat/, ai/)
│   │   ├── pages/            # Route-level page components
│   │   ├── hooks/            # Custom hooks (useSocket, useFileUpload, useDebounce)
│   │   ├── stores/           # Zustand state stores
│   │   ├── services/         # API service layer (axios)
│   │   ├── providers/        # Context providers
│   │   └── lib/              # Utilities and constants
│   └── public/               # Static assets
│
├── server/                    # Express backend
│   └── src/
│       ├── config/           # Environment, DB, external service configs
│       ├── models/           # Mongoose schemas (User, Project, Task, Message)
│       ├── controllers/      # Request handlers
│       ├── services/         # Business logic (Gemini, S3, User)
│       ├── middleware/       # Auth, validation, error handling, rate limiting
│       ├── routes/           # Express route definitions
│       ├── validators/       # Joi validation schemas
│       ├── prompts/          # AI prompt templates
│       └── utils/            # ApiError, ApiResponse, asyncHandler, logger
│
├── README.md                  # This file
└── SETUP.md                   # Detailed setup guide
```

---

## Security

- All credentials stored in environment variables (never committed)
- CORS restricted to frontend origin only
- Clerk webhook signatures verified via Svix
- Rate limiting on compute-heavy routes (AI, uploads)
- Input validation on every endpoint (Joi)
- Presigned URLs expire in 5 minutes
- S3 bucket is private (access only via presigned URLs)
- Helmet.js for secure HTTP headers

---

## Performance Optimizations

- **Code splitting** — React.lazy + Suspense for route-level chunks
- **Optimistic updates** — Kanban moves reflect instantly
- **TanStack Query caching** — Background refetch with stale-while-revalidate
- **Cursor-based pagination** — Efficient message loading without page drift
- **Direct S3 upload** — Zero server memory for file handling
- **Socket.io rooms** — Scoped broadcasts (no global fan-out)
- **Winston logger** — JSON format in production, colored dev output

---

## License

This project is built for educational and portfolio purposes.

---

<div align="center">

Built with passion by **Harsh Pawar**

</div>
