# WorkerPro Vercel Deployment Guide

## ✅ FIXED: Node.js Version Error

**Issue Resolved:** Updated to Node.js 18.x (was 20.x) to match Vercel requirements.

## Quick Fix for Permission Error

If you encounter "Permission denied" error with `./build.sh`, the deployment package now includes a fix in `vercel.json` that automatically makes the script executable.

## Deployment Steps

### 1. Download and Extract
- Download `workerpro-vercel-nodejs18.zip` 
- Extract to a new folder on your computer

### 2. Push to GitHub
```bash
cd workerpro-folder
git init
git add .
git commit -m "Initial WorkerPro deployment"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 3. Deploy to Vercel
- Go to [vercel.com](https://vercel.com)
- Click "New Project"
- Import your GitHub repository
- Vercel will auto-detect the configuration
- Add environment variables (see below)
- Click "Deploy"

### 4. Environment Variables
Add these in Vercel Project Settings → Environment Variables:

```
DATABASE_URL=your_postgresql_connection_string
NODE_ENV=production
```

### 5. Database Setup
- Use [Neon.tech](https://neon.tech) for free PostgreSQL
- Copy connection string to DATABASE_URL
- Database tables will be created automatically

## Troubleshooting

### Common Issues Fixed:
- **Build Script Error**: ✅ Fixed with automatic `chmod +x`
- **Node.js Version Error**: ✅ Fixed with Node.js 18.x
- **JSON Parse Error**: ✅ Fixed with improved error handling and CORS
- **API Routes Not Working**: Check environment variables are set
- **Database Connection Issues**: Verify DATABASE_URL format and accessibility

### If Create/Update Still Fails:
1. Check Vercel Function Logs in your dashboard
2. Ensure DATABASE_URL is correctly set
3. Verify all environment variables are added
4. Check that database has proper schema (run migrations)

## Security Note
The package includes dependencies with known vulnerabilities (mainly XLSX library). This is common in the ecosystem. For production use, consider replacing Excel functionality with CSV processing.