# 🚀 Quick Start Guide - Team Task Manager

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies

```bash
# From root directory (EtharaAi folder)
npm run install-all
```

This installs both backend and frontend dependencies.

### Step 2: Setup Environment Variables

**Backend (.env in /server):**
```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/team-task-manager
JWT_SECRET=your-super-secret-key-123
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
```

**Frontend (.env in /client):**
```
REACT_APP_API_URL=http://localhost:5000/api
```

### Step 3: Get MongoDB URI

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new project
4. Create a cluster
5. Get connection string and replace in .env

### Step 4: Run Development Servers

```bash
# Option A: Run both together (from root)
npm run dev

# Option B: Run separately

# Terminal 1 - Backend
cd server
npm run dev

# Terminal 2 - Frontend
cd client
npm start
```

✅ Backend: http://localhost:5000
✅ Frontend: http://localhost:3000

## 📝 Test Account

**Admin User:**
- Email: admin@test.com
- Password: Password123

**Member User:**
- Email: member@test.com
- Password: Password123

(Create accounts through signup if these don't exist)

## 🎯 Test Features

1. **Login** → Try both admin and member accounts
2. **Create Project** (Admin only)
3. **Add Members** → Invite your member account
4. **Create Tasks** (Admin only)
5. **Change Task Status** (All users)
6. **View Dashboard** → See statistics

## 🌐 Deploy to Railway

### Prerequisites
- GitHub account (push your repo)
- Railway account (railway.app)
- MongoDB Atlas (free tier)

### Deploy Steps

1. **Push to GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Go to railway.app**
   - Sign in with GitHub
   - Click "New Project"
   - Select "Deploy from GitHub"
   - Choose your repository

3. **Add Environment Variables**
   - Click "Variables"
   - Add these:
     ```
     PORT=5000
     MONGODB_URI=<your-mongodb-uri>
     JWT_SECRET=<your-secret-key>
     NODE_ENV=production
     FRONTEND_URL=https://<your-app>.up.railway.app
     ```

4. **Deploy**
   - Railway auto-deploys
   - Visit your live app!

## 🆘 Troubleshooting

**Port 5000 already in use?**
```bash
# Kill process using port 5000 (Windows)
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Or change PORT in .env to 5001
```

**MongoDB connection error?**
- Check connection string is correct
- Whitelist your IP in MongoDB Atlas
- Ensure database name matches

**React won't load?**
- Clear browser cache (Ctrl+Shift+Delete)
- Check if backend is running
- Verify REACT_APP_API_URL in .env

## 📊 Project Stats

- **Backend**: 2500+ lines of production-ready code
- **Frontend**: 1000+ lines of React components
- **Database**: 3 well-designed schemas
- **API Endpoints**: 15+ REST endpoints
- **Features**: 6 core features fully implemented

## 🎓 Learning Points

This project demonstrates:
✅ Full-stack MERN development
✅ JWT authentication
✅ Role-based authorization
✅ RESTful API design
✅ State management (Zustand)
✅ Component-based architecture
✅ Error handling & validation
✅ Production deployment
✅ Database design
✅ Security best practices

## 🔗 Useful Links

- [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- [Railway.app](https://railway.app)
- [Express.js Docs](https://expressjs.com)
- [React Docs](https://react.dev)

## ⭐ Next Steps

1. ✅ Setup and run locally
2. ✅ Test all features
3. ✅ Deploy to Railway
4. ✅ Create demo video
5. ✅ Submit for review

**Good luck with your assignment!** 🎯
