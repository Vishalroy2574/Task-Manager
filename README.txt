README.md

# Team Task Manager - MERN Stack Assignment

A full-stack web application for team collaboration and task management built with MongoDB, Express, React, and Node.js.

## 🚀 Features

### Authentication & Authorization
- User signup and login with JWT tokens
- Role-based access control (Admin/Member)
- Secure password hashing with bcrypt
- Token expiration and refresh handling

### Project Management
- Create and manage projects
- Add team members to projects
- Role-based project access
- Real-time project updates

### Task Management
- Create, assign, and track tasks
- Status tracking (Todo → In Progress → Done)
- Priority levels (Low, Medium, High)
- Due date management with overdue detection
- Task assignment to team members

### Dashboard
- Overview of all tasks and projects
- Task status breakdown visualization
- Overdue task tracking
- Personal task statistics
- Real-time data updates

## 🛠️ Tech Stack

### Backend
- Node.js + Express.js
- MongoDB with Mongoose ODM
- JWT Authentication
- Joi Validation
- bcryptjs for password hashing

### Frontend
- React 18 with React Router v6
- Zustand for state management
- Axios for HTTP requests
- React Toastify for notifications
- Modern CSS3 styling

### Deployment
- Railway.app
- MongoDB Atlas
- GitHub Version Control

## 📋 Prerequisites

- Node.js (v14+)
- npm or yarn
- MongoDB account (MongoDB Atlas)
- GitHub account
- Railway account

## 🔧 Installation & Setup

### 1. Clone Repository
git clone <repo-url>
cd EtharaAi

### 2. Backend Setup
cd server
npm install

Create .env file:
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/team-task-manager
JWT_SECRET=your_super_secret_jwt_key_change_in_production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

npm run dev

### 3. Frontend Setup
cd ../client
npm install

Create .env file:
REACT_APP_API_URL=http://localhost:5000/api

npm start

## 🚀 Deployment on Railway

1. Push code to GitHub
2. Go to railway.app and create new project
3. Connect GitHub repository
4. Add environment variables (MONGODB_URI, JWT_SECRET, etc.)
5. Deploy - Railway handles the rest!

## 📁 Project Structure

EtharaAi/
├── server/
│   ├── models/          - Database schemas
│   ├── routes/          - API endpoints
│   ├── controllers/     - Business logic
│   ├── middleware/      - Auth & error handling
│   ├── config/          - Database config
│   └── index.js         - Server entry
├── client/
│   ├── src/
│   │   ├── pages/       - Page components
│   │   ├── components/  - Reusable components
│   │   ├── store/       - Zustand store
│   │   ├── services/    - API services
│   │   └── styles/      - CSS files
│   └── public/
└── README.md

## 🔑 Key API Routes

### Auth
POST /api/auth/signup
POST /api/auth/login
GET /api/auth/profile

### Projects
GET /api/projects
POST /api/projects
GET /api/projects/:id
PUT /api/projects/:id
DELETE /api/projects/:id

### Tasks
GET /api/tasks/:projectId/tasks
POST /api/tasks/:projectId/tasks
PATCH /api/tasks/task/:taskId/status
DELETE /api/tasks/task/:taskId

## 👥 User Roles

Admin: Full control - create projects, manage members, create tasks
Member: Limited access - view projects, update task status

## 🎯 Core Functionality

1. User Authentication with JWT
2. Project Management
3. Task Creation & Assignment
4. Status Tracking (Todo/In Progress/Done)
5. Overdue Task Detection
6. Role-Based Access Control
7. Team Member Management
8. Dashboard with Analytics

## ✨ Highlights

✅ Production-ready code
✅ Proper error handling
✅ Role-based access control
✅ Input validation (Joi)
✅ Secure password hashing
✅ Modern UI/UX
✅ Responsive design
✅ Real-time updates
✅ Comprehensive API documentation
✅ Easy deployment on Railway

## 🧪 Quick Start

1. Sign up as Admin or Member
2. Create a project
3. Add team members
4. Create tasks and assign them
5. Track progress on dashboard
6. View analytics and overdue tasks

---

For full documentation and troubleshooting, see README.md
