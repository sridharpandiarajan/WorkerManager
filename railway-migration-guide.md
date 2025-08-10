# WorkerPro Migration to Railway Guide

## Prerequisites
- Railway account (sign up at railway.app)
- GitHub account for code repository
- Your current Neon database connection details

## Step 1: Prepare Your Code

### 1.1 Create Production Build Script
Your package.json already has the correct scripts:
- `npm run build` - Builds the React frontend
- `npm start` - Starts the Express server in production

### 1.2 Environment Variables Needed
```
DATABASE_URL=your_neon_postgres_url
NODE_ENV=production
PORT=3000
```

## Step 2: Database Migration Options

### Option A: Keep Using Neon (Recommended)
- Keep your existing Neon PostgreSQL database
- Just update the DATABASE_URL in Railway
- No data migration needed

### Option B: Migrate to Railway PostgreSQL
- Railway will provision a new PostgreSQL database
- Export data from Neon and import to Railway
- Update connection strings

## Step 3: Deploy to Railway

### 3.1 Push Code to GitHub
1. Create a new GitHub repository
2. Push your WorkerPro code to the repository

### 3.2 Deploy on Railway
1. Login to Railway dashboard
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Choose your WorkerPro repository
5. Railway will auto-detect Node.js and deploy

### 3.3 Configure Environment Variables
In Railway dashboard:
1. Go to your project > Variables tab
2. Add:
   - `DATABASE_URL`: Your Neon connection string
   - `NODE_ENV`: production
   - `PORT`: 3000

### 3.4 Configure Custom Domain
1. Go to Settings > Domains
2. Add workerlite.com
3. Update your domain DNS to point to Railway

## Step 4: DNS Configuration
Update your domain registrar:
1. Remove current A record pointing to Replit
2. Add new A record pointing to Railway's IP
3. Railway will provide the IP address in the domains section

## Step 5: SSL Certificate
Railway automatically provides SSL certificates for custom domains.

## Estimated Costs
- Railway hosting: $5-15/month (usage-based)
- Neon database: Current cost (no change)
- Domain: Current cost (no change)

## Migration Timeline
- Code preparation: 15 minutes
- GitHub setup: 10 minutes
- Railway deployment: 10 minutes
- DNS propagation: 1-24 hours
- Total active work: ~35 minutes

## Rollback Plan
If issues occur:
1. Revert DNS changes to point back to Replit
2. Your data remains safe in Neon database
3. Replit deployment stays intact as backup