# Team Task Manager - Development Instructions

## Project Overview
Full-stack MERN application for team task management with role-based access control (Admin/Member).

## Technology Stack
- **Backend**: Node.js + Express.js + MongoDB + Mongoose + JWT
- **Frontend**: React 18 + Zustand + Axios + React Router v6
- **Database**: MongoDB Atlas
- **Deployment**: Railway.app

## Directory Structure

### Backend (`/server`)
- `models/` - MongoDB schemas (User, Project, Task)
- `routes/` - Express route handlers
- `controllers/` - Business logic for auth, projects, tasks
- `middleware/` - Authentication, error handling
- `config/` - Database configuration
- `index.js` - Server entry point

### Frontend (`/client`)
- `src/pages/` - Page components (Login, Dashboard, Projects, etc.)
- `src/components/` - Reusable components (Navigation, etc.)
- `src/store/` - Zustand store for state management
- `src/services/` - API service layer
- `src/styles/` - CSS styling
- `public/` - Static HTML

## Core Features Implemented

1. **Authentication**
   - JWT-based signup and login
   - Role-based access (Admin/Member)
   - Secure password hashing with bcrypt

2. **Projects**
   - Create/read/update/delete projects
   - Add members to projects
   - Role-based access control

3. **Tasks**
   - Task creation with title, description, priority, due date
   - Status tracking (Todo → In Progress → Done)
   - Task assignment to team members
   - Overdue detection

4. **Dashboard**
   - Task statistics overview
   - Status breakdown visualization
   - Overdue tasks tracking

## Development Workflow

1. Backend runs on `http://localhost:5000`
2. Frontend runs on `http://localhost:3000`
3. Both services communicate via REST API

## Deployment on Railway

1. Connect GitHub repository to Railway
2. Set environment variables (MONGODB_URI, JWT_SECRET)
3. Railway automatically builds and deploys on push
4. App runs on Railway's domain

## Key Code Patterns

- Controllers handle request/response logic
- Models define database schemas
- Middleware provides authentication/error handling
- Services layer handles API calls from frontend
- Zustand store manages global state

## Environment Variables

### Server
```
PORT=5000
MONGODB_URI=<mongodb-connection-string>
JWT_SECRET=<secret-key>
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

### Client
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Testing Workflow

1. Create admin and member accounts
2. Admin creates a project and adds members
3. Admin creates tasks and assigns them
4. Members view projects and update task status
5. Dashboard shows aggregated statistics

## Important Notes

- All passwords are hashed with bcryptjs
- JWT tokens expire in 7 days
- Overdue detection is automatic on task fetch
- Role-based middleware ensures authorization
- Input validation using Joi schema

## Common Commands

### Backend
```bash
npm run dev    # Development with nodemon
npm start      # Production start
```

### Frontend
```bash
npm start      # Development server
npm run build  # Production build
```

### Root
```bash
npm run dev              # Run both backend and frontend
npm run install-all     # Install all dependencies
```
