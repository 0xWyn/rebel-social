# Rebel Social

**Rebel Social** is a full-stack social networking platform for creating, discovering, and participating in communities. It combines a real-time feed, clan-based communities, direct messaging, notifications, rich user profiles, media uploads, and search in one modern, responsive application.

Built with a React 19 frontend and an Express/MongoDB backend, the project demonstrates an end-to-end approach to product engineering: scalable REST APIs, authenticated real-time communication, access-controlled domain logic, media infrastructure, and a feature-oriented frontend architecture.

> Current version: **0.6.0**

## Screenshots

<table>
  <tr>
    <td align="center">
      <img src="./screenshots/homepage.png" alt="Rebel Social homepage feed" width="100%">
      <br><strong>Personalized Homepage</strong>
    </td>
    <td align="center">
      <img src="./screenshots/explore.png" alt="Rebel Social explore page" width="100%">
      <br><strong>Explore Communities</strong>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./screenshots/clanpage.png" alt="Rebel Social clan page" width="100%">
      <br><strong>Clan Community</strong>
    </td>
    <td align="center">
      <img src="./screenshots/profile.png" alt="Rebel Social user profile" width="100%">
      <br><strong>User Profile</strong>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./screenshots/messages.png" alt="Rebel Social direct messages" width="100%">
      <br><strong>Direct Messages</strong>
    </td>
    <td align="center">
      <img src="./screenshots/notifications.png" alt="Rebel Social notifications" width="100%">
      <br><strong>Notifications</strong>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="./screenshots/settings.png" alt="Rebel Social account settings" width="100%">
      <br><strong>Account Settings</strong>
    </td>
    <td align="center">
      <img src="./screenshots/authpage.png" alt="Rebel Social authentication page" width="100%">
      <br><strong>Authentication</strong>
    </td>
  </tr>
</table>

## Highlights

### Social experience

- Create posts with text, images, and video
- Like, comment, reply to, and share posts
- Browse personalized and clan-based feeds
- Search users, posts, comments, and clans
- Explore content by interest domain and category

### Communities and governance

- Create public or private clans
- Manage clan profiles, domains, tags, and access settings
- Review join requests and approve or reject applicants
- Promote, demote, or remove members
- Transfer clan ownership and manage leadership
- Schedule and manage clan lifecycle actions

### Real-time communication

- Direct, individual chat conversations
- Live message delivery through Socket.IO
- Real-time notification and feed updates
- Socket authentication with HTTP-only cookies
- Event-oriented state updates for a responsive experience

### Profiles and account controls

- Custom avatars and cover images
- Profile biographies and account information
- Following and follower networks
- Public/private account modes
- Block and unblock accounts
- Account, security, and blocked-user settings

### Notifications and safety

- Dedicated notification center
- Chat, engagement, and community notification handling
- Server-side access checks for posts and comments
- Protected API routes and role-aware clan permissions
- Scheduled maintenance for expired community records

---

## Technology

### Frontend

- React 19
- React Router 7
- Vite 8
- Tailwind CSS 4
- Axios
- Socket.IO Client
- React Easy Crop
- Feature-oriented component architecture
- Lazy-loaded routes and Suspense boundaries

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose 9
- Socket.IO 4
- JWT authentication
- bcrypt / bcryptjs
- Cookie-based credential handling
- Cloudinary media integration
- node-cron scheduled jobs

### Infrastructure and tooling

- REST API architecture
- Browser and server environment configuration
- CORS and credentials support
- Cloud-hosted MongoDB
- Cloudinary image and video delivery
- npm package management
- ESLint and Vite build tooling

---

## Architecture

```text
Rebel Social
├── frontend/
│   ├── src/
│   │   ├── app/                 # Application shell and route composition
│   │   ├── features/            # Domain-focused UI modules
│   │   ├── components/          # Reusable application components
│   │   ├── config/              # Domain and notification configuration
│   │   └── utils/               # API, uploads, and shared helpers
│   └── public/
└── backend/
    ├── controllers/             # Request and response orchestration
    ├── routes/                  # REST endpoint definitions
    ├── models/                  # Mongoose data models and indexes
    ├── middleware/              # Authentication and access control
    ├── socket/                  # Realtime authentication and handlers
    ├── helpers/                 # Cross-cutting business helpers
    ├── scripts/                 # Maintenance and data backfill jobs
    └── config/                  # Service and domain configuration
```

The frontend separates functionality by domain, including authentication, feed, posts, engagement, clans, chat, messages, notifications, profiles, explore, and settings. The backend combines REST resources with real-time Socket.IO events while keeping authorization, schema, and access decisions close to the relevant domain.

---

## Engineering Decisions

- **Feature-driven organization:** UI code is grouped by product capability instead of only by technical component type.
- **Explicit access boundaries:** Middleware protects posts, comments, accounts, and other resources before handlers perform mutations.
- **Cookie-based authentication:** HTTP-only credential handling supports refresh-token flows and keeps browser tokens out of application JavaScript.
- **Real-time by default:** Socket.IO complements REST operations for chat, notifications, feeds, and live entity updates.
- **Centralized API behavior:** Axios interceptors handle refresh attempts and authentication failures consistently.
- **Denormalized social metadata:** Engagement counts and metadata are maintained on social entities to improve reads and feed rendering.
- **Media lifecycle support:** Media uploads use Cloudinary public IDs and URLs so assets can be created and removed from the platform coherently.
- **Maintainable operational tooling:** Dedicated scripts support backfills and cleanup instead of mixing migration work into request handlers.

---

## API Overview

The backend exposes the following REST resource groups:

| Resource             | Purpose                                                          |
| -------------------- | ---------------------------------------------------------------- |
| `/api/auth`          | Registration, login, refresh, logout, and authenticated identity |
| `/api/users`         | Profiles, privacy, following, blocking, and account data         |
| `/api/posts`         | Post creation, feeds, engagement, and post operations            |
| `/api/comments`      | Threaded comments and replies                                    |
| `/api/chats`         | Conversation discovery and chat state                            |
| `/api/messages`      | Direct-message history and delivery                              |
| `/api/clans`         | Community creation, membership, roles, settings, and ownership   |
| `/api/explore`       | Domain and category discovery                                    |
| `/api/search`        | Cross-platform search                                            |
| `/api/notifications` | Notification retrieval and read state                            |

Socket.IO is used for live updates associated with these domains. REST routes remain the source of truth for durable mutations.

---

## Local Setup

### Prerequisites

- Node.js 20 or newer
- npm
- A MongoDB database
- A Cloudinary account

### 1. Clone the repository

```bash
git clone https://github.com/0xWyn/rebel-social.git
cd rebel-social
```

### 2. Configure the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/rebel-social
CLIENT_URL=http://localhost:5173
ACCESS_SECRET=replace-with-a-long-random-secret
REFRESH_SECRET=replace-with-another-long-random-secret

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Start the API:

```bash
npm run dev
```

The backend listens on `http://localhost:5000` by default.

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
npm install
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000
VITE_CLOUD_NAME=your-cloudinary-cloud-name
```

Start the development app:

```bash
npm run dev
```

Open the URL printed by Vite, normally `http://localhost:5173`.

---

## Environment Reference

| Variable                | Location | Purpose                               |
| ----------------------- | -------- | ------------------------------------- |
| `MONGO_URI`             | Backend  | MongoDB connection string             |
| `PORT`                  | Backend  | HTTP and Socket.IO server port        |
| `CLIENT_URL`            | Backend  | Allowed frontend origin               |
| `ACCESS_SECRET`         | Backend  | JWT access-token signing secret       |
| `REFRESH_SECRET`        | Backend  | JWT refresh-token signing secret      |
| `CLOUDINARY_CLOUD_NAME` | Backend  | Cloudinary account cloud name         |
| `CLOUDINARY_API_KEY`    | Backend  | Cloudinary API key                    |
| `CLOUDINARY_API_SECRET` | Backend  | Cloudinary API secret                 |
| `VITE_API_URL`          | Frontend | Backend base URL                      |
| `VITE_CLOUD_NAME`       | Frontend | Cloudinary unsigned upload cloud name |

Never commit real secrets or `.env` files.

---

## Available Commands

### Backend

```bash
cd backend
npm run dev     # Start with nodemon
npm start       # Start the server
```

### Frontend

```bash
cd frontend
npm run dev     # Start Vite development server
npm run build   # Build production assets
npm run preview # Preview the production build
npm run lint    # Run ESLint
```

---

## Production Considerations

Before deploying, configure:

- HTTPS-only cross-origin cookie settings
- Production frontend and backend origins
- MongoDB access lists and database credentials
- Strong, rotation-ready JWT secrets
- Restricted Cloudinary upload presets and credentials
- Environment-specific CORS allowlists
- Process management and application logging
- Database backup and restore procedures
- Scheduled maintenance monitoring

The repository includes a `NODE_ENV`-aware cookie configuration and separate frontend/backend environment variables to support deployed and local environments.

---

## Security

Rebel Social uses JWT authentication, cookie credentials, server-side route protection, access-control middleware, and ownership or role checks for sensitive community operations. Real-time connections are authenticated before handlers are registered.

Contributors should avoid logging secrets, place credentials only in ignored environment files, and preserve access checks when adding new mutations or resource routes.

---

## Project Status

Rebel Social is an active full-stack application. The core social, community, messaging, notification, explore, and profile flows are implemented; deployments and production infrastructure can be configured through environment variables.

---

## Author

**Winston**  
GitHub: [@0xWyn](https://github.com/0xWyn)
X: [@blacktide_x](https://x.com/blacktide_x)
