# Railway Deployment Guide

## Prerequisites
- GitHub account with code pushed
- MongoDB Atlas account (free tier works)
- Railway.app account

## Step-by-Step Deployment

### 1. Prepare Your Repository

```bash
# Make sure everything is committed
git add .
git commit -m "Prepare for Railway deployment"
git push origin main
```

### 2. Create Railway Project

1. Go to [railway.app](https://railway.app)
2. Click "New Project"
3. Select "Deploy from GitHub"
4. Select your repository
5. Click "Deploy"

### 3. Configure Environment Variables

After Railway detects your repo, add these variables:

1. Click "Variables"
2. Add each variable:

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/team-task-manager?retryWrites=true&w=majority
JWT_SECRET=generate-a-random-secret-key-here
NODE_ENV=production
FRONTEND_URL=https://your-app-name.up.railway.app
```

### 4. Get MongoDB URI

1. Go to MongoDB Atlas
2. Create free cluster
3. Click "Connect"
4. Choose "Connect your application"
5. Select Node.js driver
6. Copy connection string
7. Replace username:password with your credentials
8. Paste into Railway variables

### 5. Set Start Command

In Railway, make sure the start command is:
```
cd server && npm install && npm start
```

### 6. Deploy Frontend

For frontend deployment on Railway:
1. Add another service
2. Select "GitHub"
3. Choose the same repo
4. Set root directory to `/client`
5. Build command: `npm run build`
6. Start command: `PORT=3000 npx serve -s build`

Or use Vercel/Netlify for frontend (easier):
- Push `/client` folder to GitHub
- Deploy to Vercel (free tier)
- Set API URL environment variable

### 7. Monitor Deployment

1. Click on your service
2. Go to "Deployments"
3. Watch the build logs
4. Once deployed, you'll get a URL

### 8. Test Live Application

Visit: `https://your-app-name.up.railway.app`

## Troubleshooting Railway Deployment

**Deployment fails?**
- Check build logs
- Verify Node.js version (14+)
- Ensure all dependencies in package.json

**App crashes after deploy?**
- Check Railway logs
- Verify MONGODB_URI is correct
- Ensure JWT_SECRET is set
- Check PORT environment variable

**Database not connecting?**
- Whitelist Railway IP in MongoDB Atlas
- Go to MongoDB Atlas → Network Access
- Add Railway's IP (or allow all: 0.0.0.0/0)
- Verify connection string

**Frontend not loading?**
- Set FRONTEND_URL to your Railway URL
- Check CORS is enabled
- Verify API endpoint in frontend

## Auto-Deploy Configuration

Railway automatically deploys on push. To enable:
1. Go to Settings
2. Enable "Auto Deploy"
3. Select branch (main)
4. Every push will auto-deploy

## Environment Variables for Production

```
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/team-task-manager
JWT_SECRET=your-super-secret-key-change-this
NODE_ENV=production
FRONTEND_URL=https://your-railway-url.up.railway.app
```

## Getting Your Live URL

1. After deployment, Railway shows your app URL
2. It's in format: `https://<project-name>.up.railway.app`
3. Share this URL for assignment submission

## Scaling & Performance

- Railway free tier includes 5GB/month
- Monitor usage in Railway dashboard
- Add paid plans if needed
- Database can be MongoDB free tier

## Maintenance

1. Logs are available in Railway dashboard
2. Check logs for errors: `Railway → Logs`
3. Redeploy: Just push to GitHub
4. Scale: Add more resources if needed

## Submission Checklist

- [ ] Code pushed to GitHub
- [ ] Live URL from Railway
- [ ] README.md in repository
- [ ] Demo video (2-5 min)
- [ ] All features working on live site
- [ ] Environment variables configured
- [ ] Database connected
- [ ] CORS working

## Quick Deployment Summary

1. Push code to GitHub ✅
2. Connect Railway to GitHub ✅
3. Add environment variables ✅
4. Deploy ✅
5. Test live URL ✅
6. Submit with live URL ✅

---

**Your app is now live on Railway!** 🚀
