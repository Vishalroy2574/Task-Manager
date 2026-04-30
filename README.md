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
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Password Hashing**: bcryptjs

### Frontend
- **Library**: React 18
- **Routing**: React Router v6
- **HTTP Client**: Axios
- **State Management**: Zustand
- **Notifications**: React Toastify
- **Styling**: CSS3

### DevOps & Deployment
- **Deployment Platform**: Railway
- **Version Control**: Git/GitHub
- **Environment Management**: dotenv

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- MongoDB (local or cloud)
- Git

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd EtharaAi
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/team-task-manager
JWT_SECRET=your_super_secret_jwt_key_change_in_production
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

Start the backend server:

```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd client
npm install
```

Create a `.env` file in the `client` directory:

```
REACT_APP_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm start
```

The frontend will open at `http://localhost:3000`

## 📁 Project Structure

```
EtharaAi/
├── server/
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API routes
│   ├── controllers/     # Business logic
│   ├── middleware/      # Auth & error handling
│   ├── config/          # Database configuration
│   ├── utils/           # Utility functions
│   ├── index.js         # Server entry point
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── pages/       # Page components
│   │   ├── store/       # Zustand store
│   │   ├── services/    # API calls
│   │   ├── styles/      # CSS files
│   │   ├── utils/       # Utility functions
│   │   ├── App.jsx
│   │   └── index.js
│   ├── public/
│   └── package.json
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get user profile
- `PUT /api/auth/profile` - Update user profile

### Projects
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create new project
- `GET /api/projects/:id` - Get project details
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project
- `POST /api/projects/:id/members` - Add team member
- `DELETE /api/projects/:id/members` - Remove team member

### Tasks
- `GET /api/tasks/:projectId/tasks` - Get project tasks
- `POST /api/tasks/:projectId/tasks` - Create task
- `GET /api/tasks/task/:taskId` - Get task details
- `PUT /api/tasks/task/:taskId` - Update task
- `PATCH /api/tasks/task/:taskId/status` - Update task status
- `DELETE /api/tasks/task/:taskId` - Delete task
- `GET /api/tasks/dashboard/stats` - Get dashboard statistics

## 👥 User Roles

### Admin
- Create and manage projects
- Add/remove team members
- Create and assign tasks
- View all project data

### Member
- View assigned projects
- Update task status
- Track personal tasks

## 🚀 Deployment on Railway

### Prerequisites
- Railway account (railway.app)
- MongoDB cloud instance (MongoDB Atlas)
- GitHub repository

### Steps

1. **Connect Repository**
   - Sign in to Railway
   - Click "New Project"
   - Connect your GitHub repository

2. **Configure Environment Variables**
   - Add the following variables in Railway:
     - `PORT=5000`
     - `MONGODB_URI=<your-mongodb-uri>`
     - `JWT_SECRET=<your-secure-secret>`
     - `NODE_ENV=production`
     - `FRONTEND_URL=<your-railway-frontend-url>`

3. **Set up Build Commands**
   - Backend build: `cd server && npm install`
   - Frontend build: `cd client && npm install && npm run build`

4. **Deploy**
   - Railway will automatically build and deploy on every push

### Live URL
Your app will be live at: `https://<project-name>.up.railway.app`

## 🧪 Testing the Application

### Test Accounts

Admin Account:
- Email: admin@test.com
- Password: Password123
- Role: Admin

Member Account:
- Email: member@test.com
- Password: Password123
- Role: Member

## 📝 Features Demonstration

1. **Sign Up / Login**
   - Create a new account or login with existing credentials
   - JWT token is automatically stored in localStorage

2. **Create Projects**
   - Navigate to Projects
   - Click "New Project"
   - Add project name, description, and select a color

3. **Add Team Members**
   - Open a project
   - Click "Add Member"
   - Enter member's email address

4. **Create Tasks**
   - In project detail, click "New Task"
   - Add title, description, priority, and due date
   - Task is created and appears in the task list

5. **Track Progress**
   - Change task status using the dropdown
   - Dashboard shows real-time statistics
   - View overdue tasks and progress

## 🐛 Troubleshooting

### Backend won't start
- Ensure MongoDB is running
- Check MONGODB_URI in `.env`
- Verify all npm packages are installed

### Frontend shows blank page
- Clear browser cache
- Check that backend is running on port 5000
- Verify REACT_APP_API_URL in `.env`

### MongoDB connection errors
- Ensure IP address is whitelisted in MongoDB Atlas
- Check connection string format
- Verify username and password

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

Created for Team Task Manager Assignment

## 🤝 Support

For issues and questions, please create an issue in the GitHub repository.

---

**Happy Task Managing!** 🎯
