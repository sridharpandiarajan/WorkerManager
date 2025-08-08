# Critical Debug Steps for JSON Error

## The Root Cause
You're getting "unexpected token is not valid JSON" because Vercel is returning HTML error pages instead of JSON responses.

## Step 1: Deploy Test API First
1. Deploy this package and first test: `GET /api/test`
2. This will tell us if basic serverless functions work
3. Expected response should be JSON with environment info

## Step 2: Check Vercel Function Logs
1. In Vercel dashboard, go to Functions tab
2. Click on any failing API function
3. Look at the Runtime Logs
4. This will show the actual error causing HTML responses

## Step 3: Verify Environment Variables
The most common cause is missing DATABASE_URL:
1. Vercel dashboard → Settings → Environment Variables
2. Ensure DATABASE_URL is set and valid
3. Format: `postgresql://user:password@host:5432/database?sslmode=require`

## Step 4: Common Issues & Solutions

### Issue: "Module not found" errors
- Solution: Ensure all imports use correct relative paths
- Check: `../shared/schema` paths are correct

### Issue: "Cannot connect to database" 
- Solution: Verify DATABASE_URL format and permissions
- Test: Can you connect to DB from your local machine?

### Issue: Build failures
- Solution: Check build logs in Vercel
- Ensure: `npm run build` works locally

## Step 5: Alternative Diagnosis
If test API works but main APIs fail:
1. The issue is database connection
2. Check your PostgreSQL provider dashboard
3. Verify connection string and IP whitelist settings

## Expected Test Results
`GET /api/test` should return:
```json
{
  "success": true,
  "message": "API is working correctly",
  "database_url_exists": true
}
```

If this fails, the issue is with basic Vercel deployment, not our code.