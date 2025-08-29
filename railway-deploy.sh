#!/bin/bash
# Railway Deployment Script

echo "🚀 Preparing WorkerPro for Railway deployment..."

# Create clean deployment directory
rm -rf railway-deployment
mkdir railway-deployment

# Copy essential files only
echo "📁 Copying project files..."
cp -r client/ railway-deployment/
cp -r server/ railway-deployment/
cp -r shared/ railway-deployment/
cp -r api/ railway-deployment/

# Copy configuration files
cp package.json railway-deployment/
cp package-lock.json railway-deployment/
cp tsconfig.json railway-deployment/
cp vite.config.ts railway-deployment/
cp tailwind.config.ts railway-deployment/
cp postcss.config.js railway-deployment/
cp components.json railway-deployment/
cp drizzle.config.ts railway-deployment/
cp index.html railway-deployment/

# Copy Railway-specific files
cp railway.dockerfile railway-deployment/Dockerfile
cp .railwayignore railway-deployment/

# Create production environment template
cat > railway-deployment/.env.example << 'EOF'
# Railway Environment Variables
DATABASE_URL=your_neon_postgres_connection_string
NODE_ENV=production
PORT=3000
EOF

echo "✅ Railway deployment package ready in 'railway-deployment' folder"
echo "📝 Next steps:"
echo "1. Create GitHub repository"
echo "2. Push 'railway-deployment' contents to GitHub"
echo "3. Deploy on Railway from GitHub"
echo "4. Configure environment variables in Railway dashboard"